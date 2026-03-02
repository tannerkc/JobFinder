from fastapi import HTTPException


class AppError(Exception):
    """Base application error."""

    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class NotFoundError(AppError):
    def __init__(self, resource: str, id: str | int):
        super().__init__(f"{resource} with id '{id}' not found", 404)


class ValidationError(AppError):
    def __init__(self, message: str):
        super().__init__(message, 422)


class ScraperError(AppError):
    def __init__(self, message: str):
        super().__init__(f"Scraping failed: {message}", 502)


class LLMError(AppError):
    def __init__(self, message: str):
        super().__init__(f"LLM service error: {message}", 503)


def app_error_to_http(err: AppError) -> HTTPException:
    return HTTPException(status_code=err.status_code, detail=err.message)
