from django.db import migrations, models


def rename_amition_to_ambition(apps, schema_editor):
    Product = apps.get_model('store', 'Product')
    Product.objects.filter(slug='amition-x').update(name='Ambition X', slug='ambition-x')
    Product.objects.filter(name='Amition X').update(name='Ambition X', slug='ambition-x')


def revert_ambition_to_amition(apps, schema_editor):
    Product = apps.get_model('store', 'Product')
    Product.objects.filter(slug='ambition-x').update(name='Amition X', slug='amition-x')
    Product.objects.filter(name='Ambition X').update(name='Amition X', slug='amition-x')


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0007_flaship_cn_audit'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='longevity_hours',
            field=models.PositiveSmallIntegerField(
                blank=True,
                help_text='How long the fragrance lasts, in hours. Leave blank to hide on the storefront.',
                null=True,
            ),
        ),
        migrations.AlterField(
            model_name='product',
            name='size_ml',
            field=models.CharField(blank=True, default='50ml', max_length=20),
        ),
        migrations.AlterField(
            model_name='productreview',
            name='is_approved',
            field=models.BooleanField(default=False),
        ),
        migrations.RunPython(rename_amition_to_ambition, revert_ambition_to_amition),
    ]
