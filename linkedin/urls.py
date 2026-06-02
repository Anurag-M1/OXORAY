# linkedin/urls.py
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from linkedin import api_views
from linkedin.error_views import pretty_not_found

api_urlpatterns = [
    path("api/admin/tasks/", api_views.admin_tasks_api),
    path("api/admin/keywords/", api_views.admin_keywords_api),
    path("api/admin/profile/", api_views.admin_profile_api),
    path("api/campaigns/", api_views.campaigns_api),
    path("api/campaigns/<int:pk>/", api_views.campaign_detail_api),
    path("api/leads/", api_views.leads_api),
    path("api/leads/<int:pk>/", api_views.lead_detail_api),
    path("api/conversations/", api_views.conversations_api),
    path("api/conversations/<int:lead_pk>/", api_views.conversation_detail_api),
    path("api/conversations/<int:lead_pk>/send/", api_views.send_message_api),
    path("api/settings/", api_views.settings_api),
    path("api/settings/reset-db/", api_views.reset_db_api),
    path("api/ml-insights/", api_views.ml_insights_api),
    path("api/activity-log/", api_views.activity_log_api),
    path("api/engine/status/", api_views.engine_status_api),
    path("api/engine/start/", api_views.engine_start_api),
    path("api/engine/stop/", api_views.engine_stop_api),
    path("api/engine/logs/", api_views.engine_logs_api),
]

api_urlpatterns += [
    path(str(pattern.pattern).rstrip("/"), pattern.callback)
    for pattern in api_urlpatterns
    if str(pattern.pattern).endswith("/")
]

urlpatterns = [
    path("admin/", admin.site.urls),
] + api_urlpatterns

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

handler404 = pretty_not_found
urlpatterns += [path("<path:unknown>", pretty_not_found), path("", pretty_not_found)]
