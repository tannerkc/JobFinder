from fastapi import APIRouter

from backend.database import get_db
from backend.models.contact import (
    ContactCreate, ContactUpdate, InteractionCreate,
    LinkContactToJob, VALID_RELATIONSHIPS, VALID_INTERACTION_TYPES,
)
from backend.models.response import ApiResponse, PaginationMeta
from backend.repositories import contacts as contacts_repo
from backend.utils.exceptions import NotFoundError, ValidationError

router = APIRouter()


# --- Contacts CRUD ---

@router.post("/contacts")
async def create_contact(body: ContactCreate):
    if body.relationship not in VALID_RELATIONSHIPS:
        raise ValidationError(f"Invalid relationship. Must be one of: {', '.join(VALID_RELATIONSHIPS)}")
    async with get_db() as db:
        contact = await contacts_repo.create_contact(db, body.model_dump())
    return ApiResponse.ok(data=contact)


@router.get("/contacts")
async def list_contacts(
    page: int = 1,
    per_page: int = 25,
    company: str | None = None,
    relationship: str | None = None,
    search: str | None = None,
):
    async with get_db() as db:
        rows, total = await contacts_repo.get_contacts(
            db, page=page, per_page=per_page,
            company=company, relationship=relationship, search=search,
        )
    total_pages = (total + per_page - 1) // per_page if total > 0 else 1
    return ApiResponse.ok(
        data=rows,
        meta=PaginationMeta(page=page, per_page=per_page, total=total, total_pages=total_pages),
    )


@router.get("/contacts/{contact_id}")
async def get_contact(contact_id: int):
    async with get_db() as db:
        contact = await contacts_repo.get_contact(db, contact_id)
        if not contact:
            raise NotFoundError("Contact", contact_id)
        contact["interactions"] = await contacts_repo.get_interactions(db, contact_id)
    return ApiResponse.ok(data=contact)


@router.patch("/contacts/{contact_id}")
async def update_contact(contact_id: int, body: ContactUpdate):
    if body.relationship and body.relationship not in VALID_RELATIONSHIPS:
        raise ValidationError(f"Invalid relationship. Must be one of: {', '.join(VALID_RELATIONSHIPS)}")
    async with get_db() as db:
        contact = await contacts_repo.update_contact(db, contact_id, body.model_dump(exclude_none=True))
        if not contact:
            raise NotFoundError("Contact", contact_id)
    return ApiResponse.ok(data=contact)


@router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: int):
    async with get_db() as db:
        ok = await contacts_repo.delete_contact(db, contact_id)
        if not ok:
            raise NotFoundError("Contact", contact_id)
    return ApiResponse.ok(data={"deleted": True})


# --- Interactions ---

@router.post("/contacts/{contact_id}/interactions")
async def add_interaction(contact_id: int, body: InteractionCreate):
    if body.interaction_type not in VALID_INTERACTION_TYPES:
        raise ValidationError(f"Invalid interaction type. Must be one of: {', '.join(VALID_INTERACTION_TYPES)}")
    async with get_db() as db:
        contact = await contacts_repo.get_contact(db, contact_id)
        if not contact:
            raise NotFoundError("Contact", contact_id)
        interaction = await contacts_repo.add_interaction(
            db, contact_id, body.interaction_type, body.notes,
        )
    return ApiResponse.ok(data=interaction)


@router.get("/contacts/{contact_id}/interactions")
async def list_interactions(contact_id: int):
    async with get_db() as db:
        interactions = await contacts_repo.get_interactions(db, contact_id)
    return ApiResponse.ok(data=interactions)


# --- Job ↔ Contact Linking ---

@router.post("/jobs/{job_id}/contacts")
async def link_contact(job_id: str, body: LinkContactToJob):
    async with get_db() as db:
        linked = await contacts_repo.link_contact_to_job(db, job_id, body.contact_id)
    return ApiResponse.ok(data={"linked": linked})


@router.delete("/jobs/{job_id}/contacts/{contact_id}")
async def unlink_contact(job_id: str, contact_id: int):
    async with get_db() as db:
        ok = await contacts_repo.unlink_contact_from_job(db, job_id, contact_id)
        if not ok:
            raise NotFoundError("Job-Contact link", f"{job_id}/{contact_id}")
    return ApiResponse.ok(data={"unlinked": True})


@router.get("/jobs/{job_id}/contacts")
async def get_job_contacts(job_id: str):
    async with get_db() as db:
        contacts = await contacts_repo.get_contacts_for_job(db, job_id)
    return ApiResponse.ok(data=contacts)


@router.post("/contacts/company-counts")
async def company_contact_counts(companies: list[str]):
    async with get_db() as db:
        counts = await contacts_repo.get_companies_contact_counts(db, companies)
    return ApiResponse.ok(data=counts)
