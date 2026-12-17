from fastapi import APIRouter, HTTPException

from app.services.notification_service import (
    get_notifications,
    mark_all_read,
    mark_notification_read,
    unread_count,
)

router = APIRouter(
    prefix="/api/notifications",
    tags=["Smart Notifications"],
)


@router.get("")
def list_notifications(
    journey_id: str | None = None,
    unread_only: bool = False,
):
    notifications = get_notifications(
        journey_id=journey_id,
        unread_only=unread_only,
    )

    return {
        "success": True,
        "count": len(notifications),
        "notifications": notifications,
    }


@router.get("/unread-count")
def get_unread_count():
    return {
        "success": True,
        "unread_count": unread_count(),
    }


@router.patch("/read-all")
def read_all_notifications():
    updated = mark_all_read()

    return {
        "success": True,
        "updated": updated,
    }


@router.patch("/{notification_id}/read")
def read_notification(notification_id: str):
    success = mark_notification_read(notification_id)

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Notification not found.",
        )

    return {
        "success": True,
        "notification_id": notification_id,
        "is_read": True,
    }
