"""Product slug aliases after catalog renames."""

SLUG_ALIASES = {
    'amition-x': 'ambition-x',
    'ambition-x': 'amition-x',  # reverse lookup while older rows still exist
}


def lookup_slugs(slug: str) -> list[str]:
    slug = (slug or '').strip()
    if not slug:
        return []
    alt = SLUG_ALIASES.get(slug)
    if alt and alt != slug:
        return [slug, alt]
    return [slug]
