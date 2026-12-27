"""Spam checks for public product review submissions."""

from __future__ import annotations

import time

from django.core.cache import cache
from django.utils import timezone

from .models import ProductReview

HONEYPOT_FIELD = 'website'
STARTED_FIELD = 'form_started_at'
MIN_FILL_SECONDS = 3
MAX_FILL_SECONDS = 60 * 60 * 6
RATE_LIMIT = 3
RATE_WINDOW_SECONDS = 60 * 60
MIN_COMMENT_LENGTH = 10
MAX_COMMENT_LENGTH = 2000


def client_ip(request) -> str:
    forwarded = (request.META.get('HTTP_X_FORWARDED_FOR') or '').split(',')[0].strip()
    return forwarded or request.META.get('REMOTE_ADDR') or 'unknown'


def _payload_get(data, key, default=''):
    if hasattr(data, 'get'):
        value = data.get(key, default)
    else:
        value = default
    if isinstance(value, (list, tuple)):
        value = value[0] if value else default
    return '' if value is None else str(value).strip()


def review_spam_error(request, product) -> str | None:
    """
    Return an error message when the submission looks automated.
    Honeypot hits return a generic thank-you path via the caller.
    """
    data = request.data if hasattr(request, 'data') else request.POST
    if _payload_get(data, HONEYPOT_FIELD):
        return 'honeypot'

    started_raw = _payload_get(data, STARTED_FIELD)
    try:
        started_ms = int(started_raw)
    except (TypeError, ValueError):
        return 'Please wait a moment and try submitting your review again.'

    elapsed = (time.time() * 1000 - started_ms) / 1000
    # Allow modest client clock skew so real customers are not blocked.
    if elapsed < -120:
        return 'Please refresh the page and try submitting your review again.'
    if 0 <= elapsed < MIN_FILL_SECONDS:
        return 'Please wait a moment and try submitting your review again.'
    if elapsed > MAX_FILL_SECONDS:
        return 'This review form expired. Please refresh the page and try again.'

    ip = client_ip(request)
    cache_key = f'review-rate:{ip}'
    count = cache.get(cache_key, 0)
    if count >= RATE_LIMIT:
        return 'Too many reviews from this device. Please try again later.'

    comment = _payload_get(data, 'comment')
    if len(comment) < MIN_COMMENT_LENGTH:
        return f'Please write at least {MIN_COMMENT_LENGTH} characters in your review.'
    if len(comment) > MAX_COMMENT_LENGTH:
        return 'Please shorten your review and try again.'
    if comment.lower().count('http://') + comment.lower().count('https://') >= 2:
        return 'Please remove extra links from your review.'

    name = _payload_get(data, 'name')
    recent = timezone.now() - timezone.timedelta(hours=24)
    if ProductReview.objects.filter(
        product=product,
        name__iexact=name,
        comment__iexact=comment,
        created_at__gte=recent,
    ).exists():
        return 'This review was already submitted.'

    return None


def mark_review_submitted(request) -> None:
    ip = client_ip(request)
    cache_key = f'review-rate:{ip}'
    count = cache.get(cache_key, 0)
    cache.set(cache_key, count + 1, RATE_WINDOW_SECONDS)
