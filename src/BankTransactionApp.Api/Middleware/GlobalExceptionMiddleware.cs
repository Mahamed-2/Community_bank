using System.Net;
using System.Text.Json;

namespace BankTransactionApp.Api.Middleware;

public class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    private readonly RequestDelegate _next = next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger = logger;

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, title, detail) = exception switch
        {
            ArgumentException => (
                HttpStatusCode.BadRequest,
                "Invalid Input",
                exception.Message
            ),
            InvalidOperationException when exception.Message.Contains("not found") => (
                HttpStatusCode.NotFound,
                "Resource Not Found",
                exception.Message
            ),
            InvalidOperationException when exception.Message.Contains("already exists") => (
                HttpStatusCode.Conflict,
                "Conflict",
                exception.Message
            ),
            InvalidOperationException when exception.Message.Contains("Insufficient") => (
                HttpStatusCode.UnprocessableEntity,
                "Business Rule Violation",
                exception.Message
            ),
            _ => (
                HttpStatusCode.InternalServerError,
                "Internal Server Error",
                "An unexpected error occurred. Please try again later."
            )
        };

        context.Response.StatusCode = (int)statusCode;

        var problemDetails = new
        {
            status = (int)statusCode,
            title,
            detail,
            timestamp = DateTime.UtcNow
        };

        var json = JsonSerializer.Serialize(problemDetails, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}
