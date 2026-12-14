from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .services import fetch_and_rank_meta_ads, generate_dtc_creatives, publish_shopify_lander


@api_view(["GET"])
def meta_ads_ranking(request):
    ads = fetch_and_rank_meta_ads()
    return Response({"ads": ads})


@api_view(["POST"])
def ai_creatives(request):
    product_name = request.data.get("product_name", "").strip()
    product_pitch = request.data.get("product_pitch", "").strip()
    target_audience = request.data.get("target_audience", "Health-conscious DTC shoppers").strip()

    if not product_name or not product_pitch:
        return Response({"error": "product_name and product_pitch are required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        result = generate_dtc_creatives(product_name, product_pitch, target_audience)
        return Response(result)
    except Exception as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
def shopify_lander(request):
    try:
        result = publish_shopify_lander(
            title=request.data["title"],
            headline=request.data["headline"],
            subheadline=request.data["subheadline"],
            bullets=request.data.get("bullets", []),
        )
        return Response(result, status=status.HTTP_201_CREATED)
    except Exception as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)