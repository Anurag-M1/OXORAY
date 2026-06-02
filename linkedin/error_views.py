from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import render


def pretty_not_found(
    request: HttpRequest,
    exception: Exception | None = None,
    **kwargs: object,
) -> HttpResponse:
    if request.path.startswith("/api/"):
        return JsonResponse({"error": "Endpoint not found"}, status=404)

    return render(request, "404.html", status=404)
