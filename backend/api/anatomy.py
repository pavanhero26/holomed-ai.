import logging
from fastapi import APIRouter, HTTPException
from services.anatomy_service import get_bone_data

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/anatomy/{bone_name}")
async def get_anatomy(bone_name: str):
    """Return anatomy data for the requested bone.
    Returns a JSON payload with success flag, bone name and data dictionary.
    """
    try:
        data = get_bone_data(bone_name)
        if not data:
            raise HTTPException(status_code=404, detail="Bone not found")
        return {"success": True, "bone": data.get("name", bone_name.title()), "data": data}
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Unexpected error in anatomy endpoint")
        raise HTTPException(status_code=500, detail=str(e))
