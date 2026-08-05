using Licentra.API.DTOs.Employees;
using Licentra.API.Exceptions.Custom;
using Licentra.API.Interfaces.AuditLogs;
using Licentra.API.Interfaces.Employees;
using Licentra.API.Models;
using Licentra.API.Data;
using Microsoft.EntityFrameworkCore;

namespace Licentra.API.Services.Employees
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IEmployeeRepository _employeeRepository;
        private readonly IAuditLogService _auditLogService;
        private readonly LicentraDbContext _context;

        public EmployeeService(
            IEmployeeRepository employeeRepository,
            IAuditLogService auditLogService,
            LicentraDbContext context)
        {
            _employeeRepository = employeeRepository ??
                throw new ArgumentNullException(nameof(employeeRepository));

            _auditLogService = auditLogService ??
                throw new ArgumentNullException(nameof(auditLogService));

            _context = context ??
                throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<EmployeeDto>> GetAllAsync()
        {
            var employees = await _employeeRepository.GetAllAsync();

            return employees.Select(e => new EmployeeDto
            {
                EmployeeId = e.EmployeeId,
                EmployeeCode = e.EmployeeCode,
                FirstName = e.FirstName,
                LastName = e.LastName,
                Email = e.Email,
                Phone = e.Phone,
                DepartmentId = e.DepartmentId,
                DepartmentName = e.Department.DepartmentName,
                Designation = e.Designation,
                JoiningDate = e.JoiningDate,
                EmploymentStatus = e.EmploymentStatus,
                IsActive = e.IsActive ?? true
            });
        }

        public async Task<EmployeeDto?> GetByIdAsync(int employeeId)
        {
            var employee = await _employeeRepository.GetByIdAsync(employeeId);

            if (employee == null)
                return null;

            return new EmployeeDto
            {
                EmployeeId = employee.EmployeeId,
                EmployeeCode = employee.EmployeeCode,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Email = employee.Email,
                Phone = employee.Phone,
                DepartmentId = employee.DepartmentId,
                DepartmentName = employee.Department.DepartmentName,
                Designation = employee.Designation,
                JoiningDate = employee.JoiningDate,
                EmploymentStatus = employee.EmploymentStatus,
                IsActive = employee.IsActive ?? true
            };
        }

        public async Task<EmployeeDto> AddAsync(CreateEmployeeDto dto)
        {
            if (await _employeeRepository.EmailExistsAsync(dto.Email))
            {
                throw new ConflictException("Email already exists.");
            }

            if (!await _employeeRepository.DepartmentExistsAsync(dto.DepartmentId))
            {
                throw new BadRequestException("Invalid Department.");
            }

            if (await _employeeRepository.EmployeeCodeExistsAsync(dto.EmployeeCode))
            {
                throw new ConflictException("Employee code already exists.");
            }

            var employee = new Employee
            {
                EmployeeCode = (dto.EmployeeCode ?? string.Empty).Trim(),
                FirstName = (dto.FirstName ?? string.Empty).Trim(),
                LastName = (dto.LastName ?? string.Empty).Trim(),
                Email = (dto.Email ?? string.Empty).Trim(),
                Phone = dto.Phone?.Trim(),
                DepartmentId = dto.DepartmentId,
                Designation = (dto.Designation ?? string.Empty).Trim(),
                JoiningDate = dto.JoiningDate == default ? DateOnly.FromDateTime(DateTime.Today) : dto.JoiningDate,
                EmploymentStatus = string.IsNullOrWhiteSpace(dto.EmploymentStatus) ? "Active" : dto.EmploymentStatus.Trim(),
                IsActive = true
            };

            await _employeeRepository.AddAsync(employee);
            await _employeeRepository.SaveChangesAsync();

            await _auditLogService.LogAsync(
                "CREATE",
                "Employee",
                employee.EmployeeId,
                $"Created employee '{employee.FirstName} {employee.LastName}'"
            );

            employee = await _employeeRepository.GetByIdAsync(employee.EmployeeId)
                       ?? throw new Exception("Employee could not be loaded after creation.");

            return new EmployeeDto
            {
                EmployeeId = employee.EmployeeId,
                EmployeeCode = employee.EmployeeCode,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                Email = employee.Email,
                Phone = employee.Phone,
                DepartmentId = employee.DepartmentId,
                DepartmentName = employee.Department.DepartmentName,
                Designation = employee.Designation,
                JoiningDate = employee.JoiningDate,
                EmploymentStatus = employee.EmploymentStatus,
                IsActive = employee.IsActive ?? true
            };
        }

        public async Task<bool> UpdateAsync(int employeeId, UpdateEmployeeDto dto)
        {
            var employee = await _employeeRepository.GetByIdAsync(employeeId);

            if (employee == null)
                return false;

            if (!await _employeeRepository.DepartmentExistsAsync(dto.DepartmentId))
            {
                throw new BadRequestException("Invalid Department.");
            }

            employee.FirstName = dto.FirstName.Trim();
            employee.LastName = dto.LastName.Trim();
            employee.Email = dto.Email.Trim();
            employee.Phone = dto.Phone?.Trim();
            employee.DepartmentId = dto.DepartmentId;
            employee.Designation = dto.Designation.Trim();
            employee.JoiningDate = dto.JoiningDate;
            employee.EmploymentStatus = dto.EmploymentStatus;
            employee.IsActive = dto.IsActive;

            await _employeeRepository.UpdateAsync(employee);
            await _employeeRepository.SaveChangesAsync();

            await _auditLogService.LogAsync(
                "UPDATE",
                "Employee",
                employee.EmployeeId,
                $"Updated employee '{employee.FirstName} {employee.LastName}'"
            );

            return true;
        }

        public async Task<bool> DeleteAsync(int employeeId)
        {
            var employee = await _employeeRepository.GetByIdAsync(employeeId);

            if (employee == null)
                return false;

            bool hasActiveAssignments = await _context.LicenseAssignments.AnyAsync(la => la.EmployeeId == employeeId && la.ReturnedDate == null);
            if (hasActiveAssignments)
            {
                throw new BadRequestException("First revoke the assigned licenses then delete it from user.");
            }

            bool hasUser = await _context.Users.AnyAsync(u => u.EmployeeId == employeeId);
            if (hasUser)
            {
                throw new BadRequestException("First remove the user account/role of this employee then delete it.");
            }

            var historicAssignments = await _context.LicenseAssignments
                .Where(la => la.EmployeeId == employeeId)
                .ToListAsync();

            if (historicAssignments.Any())
            {
                _context.LicenseAssignments.RemoveRange(historicAssignments);
            }

            string employeeName = $"{employee.FirstName} {employee.LastName}";

            await _employeeRepository.DeleteAsync(employee);
            await _employeeRepository.SaveChangesAsync();

            await _auditLogService.LogAsync(
                "DELETE",
                "Employee",
                employee.EmployeeId,
                $"Deleted employee '{employeeName}'"
            );

            return true;
        }
    }
}