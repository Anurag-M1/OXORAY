"""Tests for the OXORAY CLI commands."""

from __future__ import annotations

from pathlib import Path
from unittest.mock import patch

import pytest
import httpx
from typer.testing import CliRunner

from OXORAY.cli import app
from OXORAY.client import CheckoutResult, Credentials

runner = CliRunner()

INSTANCE_RESPONSE = {
    "id": 42,
    "status": "running",
    "region": "ams3",
    "droplet_ip": "1.2.3.4",
    "server_cert": "SERVERCERT",
    "client_cert": "CLIENTCERT",
    "client_key": "CLIENTKEY",
}

VPN_ANSWERS = {
    "vpn_country": "Netherlands",
    "vpn_city": "Amsterdam",
}


def _save_vpn_config_and_token():
    from OXORAY.config import save
    save({**VPN_ANSWERS, "api_token": "tok_abc", "linkedin_email": "a@b.com"})


def _create_db_file(tmp_path) -> Path:
    data_dir = tmp_path / "data"
    data_dir.mkdir()
    (data_dir / "db.sqlite3").write_bytes(b"fake-sqlite-content")
    return data_dir


@pytest.fixture(autouse=True)
def _tmp_config(tmp_path, monkeypatch):
    monkeypatch.setattr("OXORAY.config.CONFIG_DIR", tmp_path)
    monkeypatch.setattr("OXORAY.config.CREDENTIALS_FILE", tmp_path / "credentials.json")


# ── signup / up ───────────────────────────────────────────────────
#
# Fresh-user-path tests TODO: exercise signup/up against a clean creds
# dir to reproduce the cached-state bug class (vpn wizard skipped,
# email prompt skipped, _run_signup short-circuited by stale api_token).


# ── upload-db ────────────────────────────────────────────────────


@patch("OXORAY.cli.sidecar_upload_db")
@patch("OXORAY.cli.client.get_active_instance")
def test_upload_db(mock_active, mock_upload, tmp_path):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE
    data_dir = _create_db_file(tmp_path)

    result = runner.invoke(app, ["upload-db", str(data_dir)])
    assert result.exit_code == 0
    assert "Database uploaded" in result.output
    mock_upload.assert_called_once()


# ── status ────────────────────────────────────────────────────────


@patch("OXORAY.cli.client.get_active_instance")
def test_status(mock_active):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = {"status": "running", "region": "ams3", "uptime": "2h"}

    result = runner.invoke(app, ["status"])
    assert result.exit_code == 0
    assert "running" in result.output


@patch("OXORAY.cli.client.get_active_instance", return_value=None)
def test_status_no_instance(mock_active):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    result = runner.invoke(app, ["status"])
    assert result.exit_code == 1


def test_status_no_token():
    result = runner.invoke(app, ["status"])
    assert result.exit_code == 1


# ── logs ──────────────────────────────────────────────────────────


@patch("OXORAY.cli.stream_logs")
@patch("OXORAY.cli.client.get_active_instance")
def test_logs(mock_active, mock_stream):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE

    result = runner.invoke(app, ["logs"])
    assert result.exit_code == 0
    mock_stream.assert_called_once()


@patch("OXORAY.cli.client.get_active_instance", return_value=None)
def test_logs_no_instance(mock_active):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    result = runner.invoke(app, ["logs"])
    assert result.exit_code == 1


def test_logs_no_token():
    result = runner.invoke(app, ["logs"])
    assert result.exit_code == 1


# ── down ──────────────────────────────────────────────────────────


@patch("OXORAY.cli.sidecar_download_db")
@patch("OXORAY.cli.client.destroy_instance")
@patch("OXORAY.cli.client.get_active_instance")
def test_down_downloads_then_destroys(mock_active, mock_destroy, mock_download, tmp_path):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE
    backup = tmp_path / "backup.sqlite3"

    result = runner.invoke(app, ["down", "--backup-path", str(backup)])
    assert result.exit_code == 0
    assert "Database saved to" in result.output
    assert "destroyed" in result.output

    # download must happen before destroy
    mock_download.assert_called_once()
    assert mock_download.call_args.kwargs["dest_path"] == backup.resolve()
    mock_destroy.assert_called_once_with(42)


@patch("OXORAY.cli.sidecar_download_db")
@patch("OXORAY.cli.client.destroy_instance")
@patch("OXORAY.cli.client.get_active_instance")
def test_down_no_download_flag_skips_download(mock_active, mock_destroy, mock_download):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE

    result = runner.invoke(app, ["down", "--no-download"])
    assert result.exit_code == 0
    assert "destroyed" in result.output
    mock_download.assert_not_called()
    mock_destroy.assert_called_once_with(42)


@patch("OXORAY.cli.sidecar_download_db")
@patch("OXORAY.cli.client.destroy_instance")
@patch("OXORAY.cli.client.get_active_instance")
def test_down_prompts_and_aborts_if_user_declines_overwrite(
    mock_active, mock_destroy, mock_download, tmp_path
):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE
    existing = tmp_path / "backup.sqlite3"
    existing.write_bytes(b"preexisting")

    # Answer "n" to the overwrite prompt.
    result = runner.invoke(
        app, ["down", "--backup-path", str(existing)], input="n\n"
    )
    assert result.exit_code == 1
    assert "already exists" in result.output
    assert "Aborted" in result.output

    mock_download.assert_not_called()
    mock_destroy.assert_not_called()
    # Original file is untouched.
    assert existing.read_bytes() == b"preexisting"


@patch("OXORAY.cli.sidecar_download_db", side_effect=httpx.ConnectTimeout("timed out"))
@patch("OXORAY.cli.client.destroy_instance")
@patch("OXORAY.cli.client.get_active_instance")
def test_down_destroys_anyway_if_sidecar_unreachable(
    mock_active, mock_destroy, mock_download, tmp_path
):
    """If the sidecar is unreachable, destroy proceeds — the DB is gone either way."""
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    mock_active.return_value = INSTANCE_RESPONSE

    result = runner.invoke(
        app, ["down", "--backup-path", str(tmp_path / "backup.sqlite3")]
    )
    assert result.exit_code == 0
    assert "sidecar unreachable" in result.output
    mock_destroy.assert_called_once_with(INSTANCE_RESPONSE["id"])


@patch("OXORAY.cli.client.get_active_instance", return_value=None)
def test_down_no_instance(mock_active):
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    result = runner.invoke(app, ["down"])
    assert result.exit_code == 1


# ── client.destroy_instance idempotency ──────────────────────────


@patch("OXORAY.client.httpx.request")
def test_destroy_instance_treats_404_as_success(mock_request):
    """A retried DELETE after the server already removed the row must not error."""
    import httpx as _httpx

    from OXORAY import client as client_mod
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    response = _httpx.Response(
        404, request=_httpx.Request("DELETE", "https://hub/api/instances/42/")
    )
    mock_request.return_value = response

    # Should not raise.
    client_mod.destroy_instance(42)


@patch("OXORAY.client.httpx.request")
def test_destroy_instance_propagates_other_errors(mock_request):
    import httpx as _httpx

    from OXORAY import client as client_mod
    from OXORAY.config import save
    save({"api_token": "tok_abc"})

    response = _httpx.Response(
        400, request=_httpx.Request("DELETE", "https://hub/api/instances/42/")
    )
    mock_request.return_value = response

    with pytest.raises(_httpx.HTTPStatusError):
        client_mod.destroy_instance(42)
