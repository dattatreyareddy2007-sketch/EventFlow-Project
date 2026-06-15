from pydantic import BaseModel

class SignupSchema(BaseModel):
    fullname: str
    phone: str
    email: str
    password: str

class SigninSchema(BaseModel):
    username: str
    password: str

class UserSchema(BaseModel):
    fullname: str
    phone: str
    email: str
    password: str
    role: int
    status: int

class TasksSchema(BaseModel):
    model_config = {"extra": "ignore"}
    title: str
    description: str
    createdby: int = 0
    assignedto: int
    priority: int
    deadline: str
    status: int
