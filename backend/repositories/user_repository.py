from repositories.base_repository import BaseRepository
from models.user import User


class UserRepository(BaseRepository):
    model = User

    def get_by_email(self, email):
        return User.query.filter(User.email == email.lower().strip()).first()

    def email_exists(self, email):
        return self.get_by_email(email) is not None

    def list_paginated(self, page=1, per_page=20, search=None, role=None):
        query = User.query
        if search:
            like = f"%{search}%"
            query = query.filter(db_or(User.email.ilike(like), User.full_name.ilike(like)))
        if role:
            query = query.filter(User.role == role)
        return query.order_by(User.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)


def db_or(*args):
    from sqlalchemy import or_
    return or_(*args)
