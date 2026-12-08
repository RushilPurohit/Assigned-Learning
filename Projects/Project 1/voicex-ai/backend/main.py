import json
import os
import smtplib
from datetime import datetime
from email.message import EmailMessage
from pathlib import Path
from typing import Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "store.json"
ENV_FILE = BASE_DIR / ".env"


def load_env_file() -> None:
    if not ENV_FILE.exists():
        return
    for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


load_env_file()

DEFAULT_EMPLOYEES = [
    {"id": 101, "name": "Rahul Patel", "email": "rahul@gmail.com", "phone": "9876543210", "department": "IT", "designation": "Software Developer", "location": "Vadodara", "joiningDate": "2025-06-10", "salary": 35000},
    {"id": 102, "name": "Priya Sharma", "email": "priya@gmail.com", "phone": "9876543211", "department": "HR", "designation": "HR Manager", "location": "Ahmedabad", "joiningDate": "2024-03-15", "salary": 45000},
    {"id": 103, "name": "Amit Shah", "email": "amit@gmail.com", "phone": "9876543212", "department": "Finance", "designation": "Accountant", "location": "Surat", "joiningDate": "2023-08-20", "salary": 30000},
    {"id": 104, "name": "Neha Desai", "email": "neha@gmail.com", "phone": "9876543213", "department": "IT", "designation": "Frontend Developer", "location": "Vadodara", "joiningDate": "2025-01-12", "salary": 38000},
    {"id": 105, "name": "Karan Mehta", "email": "karan@gmail.com", "phone": "9876543214", "department": "Marketing", "designation": "Marketing Executive", "location": "Rajkot", "joiningDate": "2024-07-05", "salary": 32000},
    {"id": 106, "name": "Sneha Joshi", "email": "sneha@gmail.com", "phone": "9876543215", "department": "HR", "designation": "HR Executive", "location": "Ahmedabad", "joiningDate": "2025-02-18", "salary": 28000},
    {"id": 107, "name": "Arjun Patel", "email": "arjun@gmail.com", "phone": "9876543216", "department": "IT", "designation": "Backend Developer", "location": "Vadodara", "joiningDate": "2023-11-10", "salary": 42000},
    {"id": 108, "name": "Pooja Shah", "email": "pooja@gmail.com", "phone": "9876543217", "department": "Finance", "designation": "Financial Analyst", "location": "Surat", "joiningDate": "2024-09-25", "salary": 40000},
    {"id": 109, "name": "Dev Joshi", "email": "dev@gmail.com", "phone": "9876543218", "department": "Marketing", "designation": "SEO Specialist", "location": "Rajkot", "joiningDate": "2025-04-01", "salary": 33000},
    {"id": 110, "name": "Riya Mehta", "email": "riya@gmail.com", "phone": "9876543219", "department": "IT", "designation": "UI/UX Designer", "location": "Ahmedabad", "joiningDate": "2024-12-10", "salary": 36000},
]


def load_store() -> dict[str, Any]:
    if not DATA_FILE.exists():
        initial = {
            "employees": DEFAULT_EMPLOYEES,
            "meetings": [],
            "emails": [],
            "reminders": [],
            "tasks": [],
            "conversations": [],
        }
        save_store(initial)
        return initial
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def save_store(store: dict[str, Any]) -> None:
    DATA_FILE.write_text(json.dumps(store, indent=2, ensure_ascii=False), encoding="utf-8")


def smtp_configured() -> bool:
    return bool(
        os.getenv("SMTP_HOST", "").strip()
        and os.getenv("SMTP_USER", "").strip()
        and os.getenv("SMTP_PASSWORD", "").strip()
    )


def send_smtp_emails(subject: str, body: str, recipient_emails: list[str]) -> dict[str, Any]:
    if not smtp_configured():
        return {
            "sent": False,
            "mode": "backend_stored_only",
            "detail": "SMTP credentials are not configured in backend/.env. Email saved in backend store.",
        }

    host = os.getenv("SMTP_HOST", "").strip()
    port = int(os.getenv("SMTP_PORT", "587").strip() or "587")
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    sender = os.getenv("SMTP_FROM", "").strip() or user
    use_tls = os.getenv("SMTP_USE_TLS", "true").lower() == "true"

    try:
        with smtplib.SMTP(host, port, timeout=15) as server:
            if use_tls:
                server.starttls()
            server.login(user, password)
            for addr in recipient_emails:
                msg = EmailMessage()
                msg["Subject"] = subject
                msg["From"] = sender
                msg["To"] = addr
                msg.set_content(body)
                server.send_message(msg)
        return {
            "sent": True,
            "mode": "smtp_live",
            "detail": f"Delivered {len(recipient_emails)} email(s) via SMTP ({host}).",
        }
    except Exception as exc:
        return {
            "sent": False,
            "mode": "smtp_error",
            "detail": f"SMTP error: {exc}",
        }


app = FastAPI(title="VoiceX AI Backend", version="1.0.0")

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EmployeePayload(BaseModel):
    name: str
    email: str
    phone: str = "9876500000"
    department: str = "IT"
    designation: str = "Team Member"
    location: str = "Ahmedabad"
    joiningDate: str = ""
    salary: int = 35000


class MailDispatchPayload(BaseModel):
    id: str
    subject: str
    body: str
    recipients: list[dict[str, Any]]
    sentAt: str
    triggerCommand: str
    category: str = "Meeting Invite"


class MeetingPayload(BaseModel):
    id: str
    title: str
    date: str
    time: str
    attendeeScope: str
    attendees: list[dict[str, Any]]
    createdAt: str
    triggerCommand: str


class ReminderPayload(BaseModel):
    id: str
    title: str
    dueWhen: str
    createdAt: str
    completed: bool = False


class TaskPayload(BaseModel):
    id: str
    taskName: str
    category: str
    originalVoiceCommand: str
    recognisedIntent: str
    entities: list[dict[str, Any]] = []
    requestedBy: str = "Admin"
    createdAt: str
    executionStatus: str
    approvalStatus: str
    requiresConfirmation: bool = False
    targetSystem: str
    notes: str
    isMock: bool = False


@app.get("/api/v1/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "smtpConfigured": smtp_configured(),
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/api/v1/state")
def get_state() -> dict[str, Any]:
    store = load_store()
    return {
        **store,
        "smtpConfigured": smtp_configured(),
    }


@app.get("/api/v1/employees")
def list_employees() -> list[dict[str, Any]]:
    return load_store()["employees"]


@app.post("/api/v1/employees")
def create_employee(payload: EmployeePayload) -> dict[str, Any]:
    store = load_store()
    next_id = max([100, *[int(e["id"]) for e in store["employees"]]]) + 1
    emp = payload.model_dump()
    emp["id"] = next_id
    if not emp["joiningDate"]:
        emp["joiningDate"] = datetime.now().strftime("%Y-%m-%d")
    store["employees"].append(emp)
    save_store(store)
    return emp


@app.put("/api/v1/employees/{employee_id}")
def update_employee(employee_id: int, payload: EmployeePayload) -> dict[str, Any]:
    store = load_store()
    updated_emp = None
    for idx, emp in enumerate(store["employees"]):
        if int(emp["id"]) == employee_id:
            updated_emp = {**payload.model_dump(), "id": employee_id}
            store["employees"][idx] = updated_emp
            break
    save_store(store)
    return updated_emp or {"id": employee_id, **payload.model_dump()}


@app.delete("/api/v1/employees/{employee_id}")
def remove_employee(employee_id: int) -> dict[str, Any]:
    store = load_store()
    store["employees"] = [e for e in store["employees"] if int(e["id"]) != employee_id]
    save_store(store)
    return {"deleted": employee_id}


@app.post("/api/v1/mail/send")
def dispatch_mail(payload: MailDispatchPayload) -> dict[str, Any]:
    store = load_store()
    recipient_emails = [str(r["email"]) for r in payload.recipients if r.get("email")]
    smtp_result = send_smtp_emails(payload.subject, payload.body, recipient_emails)

    status_label = (
        "Sent via SMTP"
        if smtp_result["sent"]
        else "Recorded on Backend (SMTP Not Configured)"
    )
    delivery_label = "Sent via SMTP" if smtp_result["sent"] else "Stored on Server"

    record = {
        **payload.model_dump(),
        "status": status_label,
        "smtpMode": smtp_result["mode"],
        "smtpDetail": smtp_result["detail"],
        "recipients": [
            {**r, "deliveryStatus": delivery_label} for r in payload.recipients
        ],
    }
    store["emails"].insert(0, record)
    save_store(store)
    return record


@app.post("/api/v1/meetings")
def create_meeting(payload: MeetingPayload) -> dict[str, Any]:
    store = load_store()
    record = payload.model_dump()
    store["meetings"].insert(0, record)
    save_store(store)
    return record


@app.post("/api/v1/reminders")
def create_reminder(payload: ReminderPayload) -> dict[str, Any]:
    store = load_store()
    record = payload.model_dump()
    store["reminders"].insert(0, record)
    save_store(store)
    return record


@app.post("/api/v1/tasks")
def create_task(payload: TaskPayload) -> dict[str, Any]:
    store = load_store()
    record = payload.model_dump()
    store["tasks"].insert(0, record)
    save_store(store)
    return record


@app.websocket("/ws/voice/{session_id}")
async def voice_ws(websocket: WebSocket, session_id: str) -> None:
    await websocket.accept()
    await websocket.send_json({"type": "status", "payload": {"sessionId": session_id, "state": "connected"}})
    try:
        while True:
            msg = await websocket.receive_text()
            await websocket.send_json({"type": "ack", "payload": msg})
    except WebSocketDisconnect:
        pass
