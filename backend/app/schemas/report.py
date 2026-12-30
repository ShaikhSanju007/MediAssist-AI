from pydantic import BaseModel
from datetime import datetime

class ReportOut(BaseModel):
    id: str
    patient_id: str
    name: str
    file_path: str
    file_type: str
    file_size: int
    status: str
    uploaded: datetime

    model_config = {"from_attributes": True}