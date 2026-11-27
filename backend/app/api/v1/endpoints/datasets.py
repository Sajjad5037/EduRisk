
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response

from app.services.datasets.dataset_template import (
    generate_dataset_template,
    generate_english_dataset_template
)

from app.services.datasets.csv_upload_service import (
    validate_english_csv
)

router = APIRouter()


@router.get("/template")
def download_dataset_template():
    """Download the original UCI EduRisk CSV template."""

    csv_content = generate_dataset_template()

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": (
                "attachment; filename=edurisk_student_template.csv"
            )
        },
    )


@router.get("/english-template")
def download_english_dataset_template():
    """Download the English examination CSV template."""

    csv_content = generate_english_dataset_template()

    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": (
                "attachment; filename=edurisk_english_template.csv"
            )
        },
    )


@router.post("/english-upload")
async def upload_english_dataset(
    file: UploadFile = File(...)
):
    """Upload and validate an English examination CSV."""

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported."
        )

    try:
        file_content = await file.read()

        result = validate_english_csv(file_content)

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        )

    finally:
        await file.close()
