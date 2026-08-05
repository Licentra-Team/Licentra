using System.Text.Json;
using Licentra.API.Exceptions;
using Licentra.API.Exceptions.Custom;
using Microsoft.EntityFrameworkCore;

namespace Licentra.API.Middleware
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;

        public ExceptionMiddleware(
            RequestDelegate next,
            ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, ex.Message);

                await HandleExceptionAsync(context, ex);
            }
        }

        private static readonly JsonSerializerOptions JsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        private static async Task HandleExceptionAsync(
            HttpContext context,
            Exception exception)
        {
            var response = new ErrorResponse
            {
                Success = false,
                Message = exception.Message
            };

            switch (exception)
            {
                case NotFoundException:
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
                    break;

                case ConflictException:
                    context.Response.StatusCode = StatusCodes.Status409Conflict;
                    break;

                case BadRequestException:
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    break;

                case UnauthorizedException:
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    break;

                case DbUpdateException dbUpdateEx:
                    context.Response.StatusCode = StatusCodes.Status400BadRequest;
                    string detail = dbUpdateEx.InnerException?.Message ?? dbUpdateEx.Message;
                    if (detail.Contains("LicenseAssignments", StringComparison.OrdinalIgnoreCase) ||
                        detail.Contains("FK_LicenseAssignments", StringComparison.OrdinalIgnoreCase))
                    {
                        response.Message = "First revoke the assigned licenses then delete it from user.";
                    }
                    else if (detail.Contains("Users", StringComparison.OrdinalIgnoreCase) ||
                             detail.Contains("FK_Users", StringComparison.OrdinalIgnoreCase))
                    {
                        response.Message = "First remove the user account/role of this employee then delete it.";
                    }
                    else if (detail.Contains("Employees", StringComparison.OrdinalIgnoreCase) ||
                             detail.Contains("FK_Employees", StringComparison.OrdinalIgnoreCase))
                    {
                        response.Message = "Cannot delete record: Associated employee records exist. Please reassign or delete the employees first.";
                    }
                    else if (detail.Contains("Licenses", StringComparison.OrdinalIgnoreCase) ||
                             detail.Contains("FK_Licenses", StringComparison.OrdinalIgnoreCase))
                    {
                        response.Message = "Cannot delete record: Associated software licenses exist. Please revoke or delete the licenses first.";
                    }
                    else if (detail.Contains("Software", StringComparison.OrdinalIgnoreCase) ||
                             detail.Contains("FK_Software", StringComparison.OrdinalIgnoreCase))
                    {
                        response.Message = "Cannot delete record: Associated software applications exist. Please remove the software first.";
                    }
                    else
                    {
                        response.Message = "Cannot delete or modify this record because it is referenced by other active items. Please revoke or remove related dependencies first.";
                    }
                    break;

                default:
                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    response.Message = !string.IsNullOrWhiteSpace(exception.Message) ? exception.Message : "An unexpected server error occurred. Please try again.";
                    break;
            }

            response.StatusCode = context.Response.StatusCode;

            context.Response.ContentType = "application/json";

            await context.Response.WriteAsync(
                JsonSerializer.Serialize(response, JsonOptions));
        }
    }
}