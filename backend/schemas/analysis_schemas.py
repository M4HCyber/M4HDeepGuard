from marshmallow import Schema, fields, validate


class AnalysisListQuerySchema(Schema):
    page = fields.Int(load_default=1)
    perPage = fields.Int(load_default=20, data_key="perPage")
    search = fields.Str(load_default=None)
    status = fields.Str(load_default=None, validate=validate.OneOf(["queued", "processing", "completed", "failed"]))
    mediaType = fields.Str(load_default=None, data_key="mediaType", validate=validate.OneOf(["video", "audio"]))
    sortBy = fields.Str(load_default="created_at", data_key="sortBy")
    sortDir = fields.Str(load_default="desc", data_key="sortDir", validate=validate.OneOf(["asc", "desc"]))
