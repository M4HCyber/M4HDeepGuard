"""
M4HDeepGuard - Base repository pattern.
Repositories are the only layer that talks to SQLAlchemy directly.
"""
import uuid

from core.extensions import db


class BaseRepository:
    model = None

    @staticmethod
    def _coerce_id(id_):
        """
        Ensures the primary key value is a real uuid.UUID instance.
        Postgres' UUID column type accepts strings natively, but SQLite
        (used for fast unit tests) requires an actual UUID object.
        """
        if isinstance(id_, uuid.UUID) or id_ is None:
            return id_
        try:
            return uuid.UUID(str(id_))
        except (ValueError, AttributeError, TypeError):
            return id_

    def get_by_id(self, id_):
        return db.session.get(self.model, self._coerce_id(id_))

    def list_all(self):
        return self.model.query.all()

    def create(self, **kwargs):
        instance = self.model(**kwargs)
        db.session.add(instance)
        db.session.commit()
        return instance

    def save(self, instance):
        db.session.add(instance)
        db.session.commit()
        return instance

    def delete(self, instance):
        db.session.delete(instance)
        db.session.commit()

    def commit(self):
        db.session.commit()
