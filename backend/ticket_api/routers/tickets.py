from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status

from ticket_api.database import connect
from ticket_api.dependencies import current_user
from ticket_api.schemas import TicketCreate, TicketRead, TicketUpdate

router = APIRouter(prefix="/tickets", tags=["tickets"])
UserId = Annotated[UUID, Depends(current_user)]


@router.get("", response_model=list[TicketRead])
def list_tickets(_user_id: UserId) -> list[dict]:
    with connect() as conn, conn.cursor() as cur:
        cur.execute("select * from public.tickets order by created_at desc")
        return cur.fetchall()


@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket(ticket_id: UUID, _user_id: UserId) -> dict:
    with connect() as conn, conn.cursor() as cur:
        cur.execute("select * from public.tickets where id = %s", (ticket_id,))
        ticket = cur.fetchone()
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


@router.post("", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def create_ticket(ticket: TicketCreate, user_id: UserId) -> dict:
    with connect() as conn, conn.cursor() as cur:
        cur.execute(
            """
            insert into public.tickets
                (subject, requester_name, requester_email, category, priority, status, description, created_by)
            values (%s, %s, %s, %s, %s, %s, %s, %s)
            returning *
            """,
            (
                ticket.subject,
                ticket.requester_name,
                str(ticket.requester_email),
                ticket.category.value,
                ticket.priority.value,
                ticket.status.value,
                ticket.description,
                user_id,
            ),
        )
        return cur.fetchone()


@router.put("/{ticket_id}", response_model=TicketRead)
def update_ticket(ticket_id: UUID, ticket: TicketUpdate, _user_id: UserId) -> dict:
    with connect() as conn, conn.cursor() as cur:
        cur.execute(
            """
            update public.tickets
            set subject = %s,
                requester_name = %s,
                requester_email = %s,
                category = %s,
                priority = %s,
                status = %s,
                description = %s,
                updated_at = now()
            where id = %s
            returning *
            """,
            (
                ticket.subject,
                ticket.requester_name,
                str(ticket.requester_email),
                ticket.category.value,
                ticket.priority.value,
                ticket.status.value,
                ticket.description,
                ticket_id,
            ),
        )
        updated = cur.fetchone()
    if updated is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return updated


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(ticket_id: UUID, _user_id: UserId) -> Response:
    with connect() as conn, conn.cursor() as cur:
        cur.execute("delete from public.tickets where id = %s", (ticket_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ticket not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
