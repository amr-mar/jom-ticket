from datetime import datetime
from enum import Enum
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints

Subject = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=140)]
RequesterName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]


class TicketCategory(str, Enum):
    general = "General"
    technical = "Technical"
    billing = "Billing"
    other = "Other"


class TicketPriority(str, Enum):
    low = "Low"
    medium = "Medium"
    high = "High"


class TicketStatus(str, Enum):
    open = "Open"
    in_progress = "In Progress"
    resolved = "Resolved"


class TicketFields(BaseModel):
    subject: Subject
    requester_name: RequesterName
    requester_email: EmailStr
    category: TicketCategory
    priority: TicketPriority
    status: TicketStatus
    description: Description


class TicketCreate(TicketFields):
    status: TicketStatus = TicketStatus.open


class TicketUpdate(TicketFields):
    pass


class TicketRead(TicketFields):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_by: UUID
    created_at: datetime
    updated_at: datetime
