"""
M4HDeepGuard - Pagination response helper.
Wraps a Flask-SQLAlchemy Pagination object into a consistent API shape.
"""


def paginated_response(pagination, item_serializer):
    return {
        "items": [item_serializer(item) for item in pagination.items],
        "pagination": {
            "page": pagination.page,
            "perPage": pagination.per_page,
            "totalItems": pagination.total,
            "totalPages": pagination.pages,
            "hasNext": pagination.has_next,
            "hasPrev": pagination.has_prev,
        },
    }


def parse_pagination_args(request_args, default_per_page=20, max_per_page=100):
    try:
        page = max(1, int(request_args.get("page", 1)))
    except (TypeError, ValueError):
        page = 1
    try:
        per_page = int(request_args.get("perPage", default_per_page))
    except (TypeError, ValueError):
        per_page = default_per_page
    per_page = max(1, min(per_page, max_per_page))
    return page, per_page
