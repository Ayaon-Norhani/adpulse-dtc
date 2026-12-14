from django.contrib import admin
from django.urls import path
from core import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/meta/ads/", views.meta_ads_ranking),
    path("api/ai/creatives/", views.ai_creatives),
    path("api/shopify/lander/", views.shopify_lander),
]