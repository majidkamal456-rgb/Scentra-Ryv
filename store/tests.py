from decimal import Decimal

from django.test import SimpleTestCase, override_settings

from store.shipping import calculate_shipping, shipping_range


@override_settings(
    SHIPPING_NEARBY_RATE=Decimal('0.00'),
    SHIPPING_OTHER_RATE=Decimal('0.00'),
)
class ShippingTests(SimpleTestCase):
    def test_nationwide_free_delivery(self):
        self.assertEqual(calculate_shipping(1, 'Lahore'), Decimal('0.00'))
        self.assertEqual(calculate_shipping(2, 'Lahore'), Decimal('0.00'))
        self.assertEqual(calculate_shipping(3, 'Lahore'), Decimal('0.00'))
        self.assertEqual(calculate_shipping(1, 'Karachi'), Decimal('0.00'))
        self.assertEqual(calculate_shipping(3, 'Quetta'), Decimal('0.00'))

    def test_empty_cart(self):
        self.assertEqual(calculate_shipping(0, 'Lahore'), Decimal('0.00'))

    def test_range(self):
        punjab, remote = shipping_range(1)
        self.assertEqual(punjab, Decimal('0.00'))
        self.assertEqual(remote, Decimal('0.00'))
