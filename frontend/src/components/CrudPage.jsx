import React, { useState, useEffect, useRef, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import anime from 'animejs';
import api from '../services/api';
import { AuthContext } from '../contexts/AuthContext';

// Custom Dropdown Component with right-aligned ID display and search
const CustomDropdown = ({ value, onChange, options, label, disabled = false, required = false, labelKey, valueKey }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const selectedOption = options.find(opt => opt[valueKey] == value);
  const displayLabel = selectedOption ? (selectedOption[labelKey] || selectedOption.name || selectedOption[valueKey]) : `-- Select ${label} --`;
  const displayId = selectedOption ? selectedOption[valueKey] : '';

  const filteredOptions = searchTerm.trim() === ''
    ? options
    : options.filter(opt => {
      const label = String(opt[labelKey] || opt.name || opt[valueKey]).toLowerCase();
      const id = String(opt[valueKey]).toLowerCase();
      const search = searchTerm.toLowerCase();
      return label.includes(search) || id.includes(search);
    });

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '0.65rem 0.85rem',
          borderRadius: '10px',
          border: '1px solid rgba(0, 0, 0, 0.12)',
          background: disabled ? 'var(--bg-tertiary)' : 'rgba(255, 255, 255, 0.5)',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          opacity: disabled ? 0.6 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'monospace',
          textAlign: 'left',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <span>{displayLabel}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 'bold' }}>({displayId ? `ID: ${displayId}` : ''})</span>
      </button>

      {isOpen && !disabled && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          right: 0,
          width: '100%',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          zIndex: 1000,
          maxHeight: '320px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          fontFamily: 'monospace',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Search Input */}
          <input
            ref={searchInputRef}
            type="text"
            placeholder={`Search by name or ID...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '0.65rem 0.85rem',
              borderBottom: '1px solid var(--border-color)',
              border: 'none',
              borderRadius: '8px 8px 0 0',
              background: 'var(--bg-main)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              outline: 'none',
              flexShrink: 0
            }}
            onClick={(e) => e.stopPropagation()}
          />

          {/* Options List */}
          <div style={{ overflowY: 'auto', flex: 1, minHeight: '0' }}>
            <div
              onClick={() => {
                onChange('');
                setIsOpen(false);
                setSearchTerm('');
              }}
              style={{
                padding: '0.65rem 0.85rem',
                cursor: 'pointer',
                background: value === '' ? 'rgba(249, 115, 22, 0.2)' : 'transparent',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = value === '' ? 'rgba(249, 115, 22, 0.2)' : 'transparent'}
            >
              <span>-- Select {label} --</span>
            </div>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt[valueKey]}
                  onClick={() => {
                    onChange(opt[valueKey]);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  style={{
                    padding: '0.65rem 0.85rem',
                    cursor: 'pointer',
                    background: value == opt[valueKey] ? 'rgba(249, 115, 22, 0.2)' : 'transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = value == opt[valueKey] ? 'rgba(249, 115, 22, 0.2)' : 'transparent'}
                >
                  <span>{opt[labelKey] || opt.name || opt[valueKey]}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', marginLeft: '1rem', flexShrink: 0 }}>ID: {opt[valueKey]}</span>
                </div>
              ))
            ) : (
              <div style={{
                padding: '1rem 0.85rem',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                fontSize: '0.85rem'
              }}>
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Entity Name and Toast Message Helpers
const getEntityName = (pageTitle) => {
  if (!pageTitle) return 'Record';
  let cleanTitle = pageTitle.trim();
  if (cleanTitle.toLowerCase().endsWith('assignments')) return 'License Assignment';
  if (cleanTitle.toLowerCase().endsWith('software')) return 'Software';
  if (cleanTitle.toLowerCase().endsWith('employees')) return 'Employee';
  if (cleanTitle.toLowerCase().endsWith('departments')) return 'Department';
  if (cleanTitle.toLowerCase().endsWith('licenses')) return 'License';
  if (cleanTitle.toLowerCase().endsWith('vendors')) return 'Vendor';
  if (cleanTitle.toLowerCase().endsWith('roles')) return 'Role';
  if (cleanTitle.toLowerCase().endsWith('users')) return 'User';
  if (cleanTitle.endsWith('s') && cleanTitle.length > 1) return cleanTitle.slice(0, -1);
  return cleanTitle;
};

const getSuccessMessage = (pageTitle, isEdit) => {
  const entity = getEntityName(pageTitle);
  if (isEdit) {
    return `${entity} updated successfully!`;
  }
  const lower = entity.toLowerCase();
  if (lower === 'role') return `New Role created successfully!`;
  if (lower === 'user') return `New User registered successfully!`;
  return `New ${entity} added successfully!`;
};

const getDeleteMessage = (pageTitle) => {
  const entity = getEntityName(pageTitle);
  return `${entity} deleted successfully!`;
};

// Toast Notification Banner Component
const ToastNotification = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isDelete = toast.type === 'delete';
  const isError = toast.type === 'error';

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        zIndex: 9999999,
        display: 'flex',
        alignItems: 'center',
        gap: '0.85rem',
        padding: '0.9rem 1.4rem',
        borderRadius: '16px',
        background: isError
          ? 'rgba(239, 68, 68, 0.94)'
          : isDelete
          ? 'rgba(239, 68, 68, 0.94)'
          : 'rgba(16, 185, 129, 0.94)',
        color: '#ffffff',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.25) inset',
        fontSize: '0.95rem',
        fontWeight: '600',
        animation: 'toastSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        maxWidth: '420px',
        cursor: 'default'
      }}
    >
      <span style={{ fontSize: '1.35rem' }}>
        {isError ? '⚠️' : isDelete ? '🗑️' : '🎉'}
      </span>
      <span style={{ flex: 1, lineHeight: '1.4' }}>{toast.message}</span>
      <button
        onClick={onClose}
        style={{
          background: 'rgba(255, 255, 255, 0.2)',
          border: 'none',
          color: '#ffffff',
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '0.85rem',
          marginLeft: '0.5rem',
          transition: 'background 0.2s'
        }}
        title="Close notification"
      >
        ✕
      </button>
    </div>,
    document.body
  );
};

const CrudPage = ({ title, endpoint: endpointProp, columns: columnsProp, config }) => {
  const { user } = useContext(AuthContext);
  const userRole = user?.role?.toLowerCase() || '';
  const isAdmin = userRole.includes('admin');
  const isManager = userRole.includes('manager');

  const location = useLocation();
  const endpoint = config?.endpoint || endpointProp;
  const predefinedColumns = config?.columns || columnsProp || [];
  const idKey = config?.idKey || 'id';
  const formFields = config?.formFields || [];
  const readOnly = config?.readOnly || false;

  const [data, setData] = useState([]);
  const [displayColumns, setDisplayColumns] = useState(predefinedColumns);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, item: null });

  const tableRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, [endpoint, location.pathname, config]);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  const generateColumnsFromData = (items) => {
    // If the user is NOT an admin, respect the predefined column filter
    if (!isAdmin && predefinedColumns && predefinedColumns.length > 0) {
      return predefinedColumns;
    }
    
    if (items.length === 0) return predefinedColumns;

    // Get all keys from the first item
    const allKeys = Object.keys(items[0]);

    // Generate columns from all keys, filtering out complex nested object references to keep table neat
    let generatedColumns = allKeys
      .filter(key => typeof items[0][key] !== 'object' || items[0][key] === null)
      .map(key => ({
        key,
        label: key
          .replace(/([A-Z])/g, ' $1') // Add space before capital letters
          .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
          .trim()
      }));

    if (!isAdmin && !isManager) {
      generatedColumns = generatedColumns.filter(col => {
        const lowerKey = col.key.toLowerCase();

        // Hide sensitive license columns from non-admins
        if (endpoint === '/license') {
          const hiddenLicenseKeys = [
            'licensekey', 'licensetype', 'purchasedate',
            'expirydate', 'purchasecost', 'seats', 'licensestatus'
          ];
          if (hiddenLicenseKeys.includes(lowerKey)) {
            return false;
          }
        }

        // Hide vendorId, isSubscription, isActive from software table for non-admins
        if (endpoint === '/software') {
          const hiddenSoftwareKeys = ['vendorid', 'issubscription', 'isactive'];
          if (hiddenSoftwareKeys.includes(lowerKey)) {
            return false;
          }
        }

        return !lowerKey.includes('assignedby') && !lowerKey.includes('createdat');
      });
    }

    // Interchange Column Positions of IsActive and EmploymentStatus for Employees
    if (endpoint === '/employees') {
      const activeIdx = generatedColumns.findIndex(c => c.key.toLowerCase() === 'isactive');
      const statusIdx = generatedColumns.findIndex(c => c.key.toLowerCase() === 'employmentstatus');
      if (activeIdx !== -1 && statusIdx !== -1) {
        const temp = generatedColumns[activeIdx];
        generatedColumns[activeIdx] = generatedColumns[statusIdx];
        generatedColumns[statusIdx] = temp;
      }
    }

    return generatedColumns;
  };

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      let targetEndpoint = endpoint;
      if (location.pathname === '/assigned') {
        targetEndpoint = '/licenseassignment/my-assignments';
      }
      const response = await api.get(targetEndpoint);
      const resPayload = (response.data && response.data.data !== undefined) ? response.data.data : response.data;
      const items = Array.isArray(resPayload) ? resPayload : (resPayload ? [resPayload] : []);
      setData(items);

      // Generate columns from all database fields
      const cols = generateColumnsFromData(items);
      setDisplayColumns(cols);

      setLoading(false);
    } catch (error) {
      console.error(`Error fetching data for ${endpoint}:`, error);
      setErrorMsg('Failed to load data from backend server.');
      setData([]);
      setDisplayColumns(predefinedColumns);
      setLoading(false);
    }
  };

  const getItemId = (item) => {
    if (!item) return null;
    if (item[idKey] !== undefined) return item[idKey];
    if (item.id !== undefined) return item.id;
    // Fallback search for any key ending with Id
    const altKey = Object.keys(item).find(k => k.toLowerCase().endsWith('id'));
    return altKey ? item[altKey] : null;
  };

  const handleDelete = (item) => {
    const id = getItemId(item);
    if (!id) return;
    setDeleteConfirm({ isOpen: true, item });
  };

  const confirmDelete = async () => {
    const item = deleteConfirm.item;
    const id = getItemId(item);
    if (!id) return;

    try {
      await api.delete(`${endpoint}/${id}`);
      setToast({ message: getDeleteMessage(title), type: 'delete' });
      
      // Animate row removal smoothly
      anime({
        targets: `#row-${id}`,
        translateX: [0, 50],
        opacity: [1, 0],
        duration: 300,
        easing: 'easeInQuad',
        complete: () => {
          setData(prev => prev.filter(i => getItemId(i) !== id));
        }
      });
    } catch (err) {
      let msg = err.response?.data?.message || err.response?.data?.Message || err.response?.data?.title;
      if (!msg) {
        if (typeof err.response?.data === 'string' && err.response.data.length < 200) {
          msg = err.response.data;
        } else {
          msg = err.message || 'Failed to delete record. Please check dependencies.';
        }
      }
      setToast({ message: msg, type: 'error' });
    } finally {
      setDeleteConfirm({ isOpen: false, item: null });
    }
  };

  const [optionsMap, setOptionsMap] = useState({});

  const loadSelectOptions = async () => {
    const selectFields = formFields.filter(f => f.type === 'select' && f.endpoint);
    for (const field of selectFields) {
      try {
        const res = await api.get(field.endpoint);
        const list = Array.isArray(res.data) ? res.data : (res.data ? [res.data] : []);
        setOptionsMap(prev => ({ ...prev, [field.name]: list }));
      } catch (e) {
        console.error(`Failed to load options for field ${field.name}:`, e);
      }
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    const initialForm = {};
    formFields.forEach(f => {
      if (typeof f.defaultValue === 'function') {
        initialForm[f.name] = f.defaultValue();
      } else if (f.defaultValue !== undefined) {
        initialForm[f.name] = f.defaultValue;
      } else {
        initialForm[f.name] = '';
      }
    });
    setFormData(initialForm);
    setFormError('');
    setIsModalOpen(true);
    loadSelectOptions();
  };

  // Auto-open Add modal if navigated with action=add or openAdd=true
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('action') === 'add' || queryParams.get('openAdd') === 'true' || location.state?.openAdd) {
      openAddModal();
    }
  }, [location.search, location.state]);

  const openEditModal = (item) => {
    setEditingItem(item);
    const initialForm = {};
    formFields.forEach(f => {
      if (f.type === 'password' || f.name === 'password') {
        initialForm[f.name] = '';
      } else {
        initialForm[f.name] = item[f.name] !== undefined && item[f.name] !== null ? item[f.name] : '';
      }
    });
    setFormData(initialForm);
    setFormError('');
    setIsModalOpen(true);
    loadSelectOptions();
  };

  const handleInputChange = (fieldName, value) => {
    let parsedVal = value;
    if (value === 'true') parsedVal = true;
    if (value === 'false') parsedVal = false;

    setFormData(prev => {
      const updated = { ...prev, [fieldName]: parsedVal };

      try {
        const currentField = formFields.find(f => f.name === fieldName);
        const opts = optionsMap[fieldName] || (typeof selectOptions !== 'undefined' ? selectOptions[fieldName] : null);
        if (currentField && currentField.autofill && opts) {
          const selectedOpt = opts.find(opt => String(opt[currentField.valueKey || 'id']) === String(value));
          if (selectedOpt) {
            Object.keys(currentField.autofill).forEach(targetKey => {
              const rule = currentField.autofill[targetKey];
              if (typeof rule === 'function') {
                try {
                  updated[targetKey] = rule(selectedOpt) || '';
                } catch (e) {
                  console.error("Autofill func error:", e);
                }
              } else if (selectedOpt[rule] !== undefined && selectedOpt[rule] !== null) {
                let val = selectedOpt[rule];
                if (targetKey === 'username' && typeof val === 'string' && val.includes('@')) {
                  val = val.split('@')[0];
                }
                updated[targetKey] = String(val);
              }
            });
          }
        }
      } catch (err) {
        console.error("Autofill error:", err);
      }

      // Clear any dependent fields when parent field changes
      formFields.forEach(field => {
        if (field.dependsOn === fieldName && field.filterKey) {
          updated[field.name] = '';
        }
      });
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    // Format payload before posting
    const payload = { ...formData };
    if (editingItem) {
      if (payload.password === '' || payload.password === null || payload.password === undefined) {
        delete payload.password;
      }
    }
    formFields.forEach(f => {
      if (typeof f.hideIf === 'function' && f.hideIf(payload)) {
        payload[f.name] = null;
      } else if (payload[f.name] !== '' && payload[f.name] !== null && payload[f.name] !== undefined) {
        if (f.type === 'number' || (f.type === 'select' && f.valueKey)) {
          const num = Number(payload[f.name]);
          if (!isNaN(num)) payload[f.name] = num;
        }
      }
    });

    // Helper to safely convert status strings to tinyint byte numbers for DB
    const parseStatusByte = (val, defaultVal = 1) => {
      if (val === undefined || val === null || val === '') return defaultVal;
      if (typeof val === 'number') return val;
      const num = Number(val);
      if (!isNaN(num)) return num;
      const lower = String(val).toLowerCase();
      if (lower.includes('active') || lower.includes('valid') || lower.includes('assigned')) return 1;
      if (lower.includes('expired') || lower.includes('returned') || lower.includes('inactive')) return 2;
      if (lower.includes('pending') || lower.includes('suspended')) return 3;
      return defaultVal;
    };

    // Provide default required fields for backend DTOs if omitted
    const todayStr = new Date().toISOString().split('T')[0];
    if (payload.purchaseDate === undefined || payload.purchaseDate === '') payload.purchaseDate = todayStr;
    payload.licenseStatus = parseStatusByte(payload.licenseStatus, 1);
    if (payload.joiningDate === undefined || payload.joiningDate === '') payload.joiningDate = todayStr;
    if (payload.assignedDate === undefined || payload.assignedDate === '') payload.assignedDate = new Date().toISOString();
    payload.assignmentStatus = parseStatusByte(payload.assignmentStatus, 1);
    if (!payload.assignedByUserId) payload.assignedByUserId = 0;

    try {
      if (editingItem) {
        const id = getItemId(editingItem);
        await api.put(`${endpoint}/${id}`, payload);
        setToast({ message: getSuccessMessage(title, true), type: 'success' });
      } else {
        await api.post(endpoint, payload);
        setToast({ message: getSuccessMessage(title, false), type: 'success' });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Error saving record:', err);
      let msg = null;
      if (err.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err.response?.status === 409) {
        msg = 'Department / Record with this name already exists (409 Conflict).';
      } else if (err.response?.status === 403) {
        msg = 'Access Denied (403 Forbidden): Your user account role does not have Administrator permissions for this operation. Please log in again.';
      } else if (err.response?.status === 401) {
        msg = 'Session Expired (401 Unauthorized): Please log in again.';
      } else if (err.response?.data?.title) {
        msg = err.response.data.title;
      } else if (err.response?.data?.errors) {
        const errObj = err.response.data.errors;
        const firstKey = Object.keys(errObj)[0];
        msg = `${firstKey}: ${Array.isArray(errObj[firstKey]) ? errObj[firstKey][0] : errObj[firstKey]}`;
      } else if (typeof err.response?.data === 'string' && err.response.data.length < 200) {
        msg = err.response.data;
      } else if (err.message) {
        msg = err.message;
      }
      setFormError(msg || 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState(idKey);
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    setSortKey(idKey || (displayColumns[0]?.key || ''));
    const params = new URLSearchParams(location.search);
    const initialSearch = params.get('search') || '';
    setSearchQuery(initialSearch);
    setSortOrder('asc');
  }, [idKey, endpoint, displayColumns, location.search]);

  const handleHeaderClick = (key) => {
    if (sortKey === key) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleExportExcel = () => {
    if (processedData.length === 0) return;

    // Header row
    const headers = displayColumns.map(col => `"${col.label.replace(/"/g, '""')}"`).join(',');

    // Data rows
    const rows = processedData.map(item =>
      displayColumns.map(col => {
        let val = item[col.key];
        if (val === null || val === undefined) {
          val = '';
        } else if (typeof val === 'boolean') {
          val = val ? 'Active' : 'Inactive';
        } else {
          val = String(val);
        }
        return `"${val.replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title.replace(/\s+/g, '_')}_Export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processedData = React.useMemo(() => {
    let result = [...data];

    // Role-based filtering for employees
    if (!isAdmin && !isManager) {
      if (endpoint === '/licenseassignment' || endpoint === '/users') {
        result = result.filter(item => item.employeeId === user?.employeeId);
      }
    }

    // Apply license filter from query params (for licenses module)
    const queryParams = new URLSearchParams(location.search);
    const filter = queryParams.get('filter');

    if (filter && endpoint === '/license') {
      const today = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      if (filter === 'expired') {
        result = result.filter(item => {
          if (!item.expiryDate) return false;
          const expDate = new Date(item.expiryDate);
          return expDate < today;
        });
      } else if (filter === 'expiringsoon') {
        result = result.filter(item => {
          if (!item.expiryDate) return false;
          const expDate = new Date(item.expiryDate);
          return expDate >= today && expDate <= thirtyDaysFromNow;
        });
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(item =>
        displayColumns.some(col => {
          const val = item[col.key];
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(q);
        })
      );
    }

    if (sortKey) {
      result.sort((a, b) => {
        let valA = a[sortKey];
        let valB = b[sortKey];

        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;

        let comp = 0;
        const numA = Number(valA);
        const numB = Number(valB);
        if (!isNaN(numA) && !isNaN(numB) && typeof valA !== 'boolean' && typeof valB !== 'boolean') {
          comp = numA - numB;
        } else {
          comp = String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
        }

        return sortOrder === 'asc' ? comp : -comp;
      });
    }

    return result;
  }, [data, searchQuery, sortKey, sortOrder, displayColumns, endpoint, location]);

  // Get row style based on license expiry status
  const getRowStyle = (item) => {
    if (endpoint === '/license' && item.expiryDate) {
      const today = new Date();
      const expDate = new Date(item.expiryDate);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      if (expDate < today) {
        // Expired - red background & red left accent border
        return {
          background: 'var(--row-expired-bg)',
          borderLeft: '6px solid var(--row-expired-border, #dc2626)',
          status: 'expired'
        };
      } else if (expDate <= thirtyDaysFromNow) {
        // Expiring soon - yellow background & amber left accent border
        return {
          background: 'var(--row-warning-bg)',
          borderLeft: '6px solid var(--row-warning-border, #d97706)',
          status: 'warning'
        };
      }
    }
    return { background: 'transparent', borderLeft: '6px solid transparent', status: null };
  };

  const formatDateValue = (val) => {
    if (!val) return '-';
    const str = String(val).trim();
    const isIso = /^\d{4}-\d{2}-\d{2}/.test(str);
    if (!isIso) return str;

    const d = new Date(str);
    if (isNaN(d.getTime())) return str;

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const formattedDate = `${day}/${month}/${year}`;

    if (str.includes('T') || str.includes(':')) {
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
      const formattedTime = `${hours}:${minutes}:${seconds}`;

      return (
        <div style={{ lineHeight: '1.3' }}>
          <div>{formattedDate}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '500' }}>
            {formattedTime}
          </div>
        </div>
      );
    }

    return formattedDate;
  };

  const renderCellValue = (item, col) => {
    const val = item[col.key];
    const lowerKey = String(col.key).toLowerCase();

    if (val === null || val === undefined || val === '') return '-';

    if (typeof val === 'boolean') {
      return val ? 'Active' : 'Inactive';
    }

    if (lowerKey.includes('status')) {
      if (val === 1) return 'Active';
      if (val === 0 || val === 2) return 'Inactive';
      if (val === 3) return 'Pending';
    }

    if (lowerKey.includes('expiry') && endpoint === '/license' && val) {
      const formatted = formatDateValue(val);
      const today = new Date();
      const expDate = new Date(val);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      if (expDate < today) {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
            <span>{formatted}</span>
            <span className="status-pill status-pill-expired">🚨 EXPIRED</span>
          </div>
        );
      } else if (expDate <= thirtyDaysFromNow) {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
            <span>{formatted}</span>
            <span className="status-pill status-pill-warning">⚠️ EXPIRING SOON</span>
          </div>
        );
      }
    }

    if (lowerKey.includes('date') || lowerKey.endsWith('at') || (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val))) {
      return formatDateValue(val);
    }

    return val;
  };

  const canModify = !readOnly && (isAdmin || (isManager && endpoint === '/licenseassignment'));

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{title}</h2>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {(isAdmin || isManager) && (
            <button
              onClick={handleExportExcel}
              className="btn btn-secondary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.6rem 1.25rem',
                fontWeight: '600'
              }}
              title={`Export ${title} to Excel`}
            >
              📥 Export Excel
            </button>
          )}
          {canModify && formFields.length > 0 && (
            <button onClick={openAddModal} className="btn btn-primary">
              + Add New
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div style={{ background: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '0.75rem 1.25rem', borderRadius: 'var(--border-radius-sm)', marginBottom: '1.5rem', border: '1px solid rgba(220, 38, 38, 0.2)' }}>
          {errorMsg}
        </div>
      )}

      {/* Search and Filter Controls */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1.25rem',
        background: 'var(--bg-surface)',
        padding: '0.85rem 1.25rem',
        borderRadius: 'var(--border-radius-sm)',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '240px' }}>
          <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>🔍</span>
          <input
            type="text"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              padding: '0.5rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-main)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Sort Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sort By:</span>
          <select
            value={sortKey}
            onChange={(e) => {
              setSortKey(e.target.value);
              setSortOrder('asc');
            }}
            style={{
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-main)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {displayColumns.map(col => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table ref={tableRef} className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {displayColumns.map(col => {
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      onClick={() => handleHeaderClick(col.key)}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      title={`Click to sort by ${col.label}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>{col.label}</span>
                        {isSorted ? (
                          <span style={{ fontSize: '0.75rem', color: 'var(--primary-color)' }}>
                            {sortOrder === 'asc' ? '▲' : '▼'}
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.75rem', opacity: 0.3 }}>⇅</span>
                        )}
                      </div>
                    </th>
                  );
                })}
                {canModify && <th style={{ width: '150px' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={displayColumns.length + (canModify ? 1 : 0)} style={{ textAlign: 'center', padding: '2rem' }}>Loading...</td></tr>
              ) : processedData.length === 0 ? (
                <tr><td colSpan={displayColumns.length + (canModify ? 1 : 0)} style={{ textAlign: 'center', padding: '2rem' }}>No matching records found.</td></tr>
              ) : (
                processedData.map((item, idx) => {
                  const id = getItemId(item) || idx;
                  const rowStyleInfo = getRowStyle(item);
                  return (
                    <tr key={id} id={`row-${id}`} className="table-row" style={{ opacity: 1, background: rowStyleInfo.background, borderLeft: rowStyleInfo.borderLeft }}>
                      {displayColumns.map(col => (
                        <td key={`${id}-${col.key}`}>
                          {renderCellValue(item, col)}
                        </td>
                      ))}
                      {canModify && (
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {formFields.length > 0 && (
                              <button onClick={() => openEditModal(item)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                                Edit
                              </button>
                            )}
                            <button onClick={() => handleDelete(item)} className="btn btn-danger" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && createPortal(
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                {editingItem ? `Edit ${title.slice(0, -1)}` : `Add New ${title.slice(0, -1)}`}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  lineHeight: 1,
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px'
                }}
                title="Close"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div style={{ background: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '0.5rem 1rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="modal-form-container">
              <div className="modal-form-grid">
                {formFields.map(field => {
                  if (typeof field.hideIf === 'function' && field.hideIf(formData)) {
                    return null;
                  }
                  const isRequired = typeof field.required === 'function'
                    ? field.required(formData, editingItem)
                    : (editingItem && (field.type === 'password' || field.name === 'password') ? false : field.required);

                  const displayLabel = (editingItem && (field.editLabel || field.name === 'password'))
                    ? (field.editLabel || 'EDIT PASSWORD').toUpperCase()
                    : field.label.toUpperCase();

                  const fieldPlaceholder = (editingItem && (field.type === 'password' || field.name === 'password'))
                    ? (field.placeholder || '(leave blank to keep unchanged)')
                    : field.placeholder;

                  const isDependentField = field.dependsOn && field.filterKey;
                  const parentValue = isDependentField ? formData[field.dependsOn] : null;
                  const isDisabled = isDependentField && !parentValue;

                  let filteredOptions = optionsMap[field.name] || [];
                  if (isDependentField && parentValue && optionsMap[field.name]) {
                    filteredOptions = optionsMap[field.name].filter(opt =>
                      opt[field.filterKey] == parentValue
                    );
                  }

                  const isFullWidth = field.type === 'textarea' || field.fullWidth || field.name === 'licenseKey' || field.name === 'description' || field.name === 'notes';

                  return (
                    <div key={field.name} className={`modal-form-field ${isFullWidth ? 'full-width' : ''}`}>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        {displayLabel} {isRequired && '*'} {isDependentField && !parentValue && <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem' }}>(Select {formFields.find(f => f.name === field.dependsOn)?.label} first)</span>}
                      </label>
                      {field.type === 'select' ? (
                        field.options ? (
                          <select
                            value={formData[field.name] !== undefined ? formData[field.name] : ''}
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            required={isRequired}
                            disabled={isDisabled}
                            style={{ opacity: isDisabled ? 0.6 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                          >
                            <option value="">-- Select {field.label} --</option>
                            {field.options.map(opt => (
                              <option key={typeof opt === 'object' ? opt.value : opt} value={typeof opt === 'object' ? opt.value : opt}>
                                {typeof opt === 'object' ? opt.label : opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <CustomDropdown
                            value={formData[field.name] !== undefined ? formData[field.name] : ''}
                            onChange={(val) => handleInputChange(field.name, val)}
                            options={filteredOptions}
                            label={field.label}
                            disabled={isDisabled}
                            required={isRequired}
                            labelKey={field.labelKey}
                            valueKey={field.valueKey}
                          />
                        )
                      ) : (
                        <input
                          type={field.type || 'text'}
                          value={formData[field.name] !== undefined ? formData[field.name] : ''}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                          required={isRequired}
                          placeholder={fieldPlaceholder}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="modal-form-actions">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary" style={{ minWidth: '110px' }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ minWidth: '130px' }}>
                  {saving ? 'Saving...' : (editingItem ? 'Save Changes' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Custom Liquid Glass Delete Confirmation Modal */}
      {deleteConfirm.isOpen && createPortal(
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(5, 10, 20, 0.82)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          animation: 'modalBackdropFade 0.35s ease-out'
        }}>
          <div style={{
            width: '90%',
            maxWidth: '440px',
            background: 'var(--bg-main)',
            border: '2px solid rgba(239, 68, 68, 0.45)',
            borderRadius: '28px',
            padding: '2.75rem 2.25rem',
            textAlign: 'center',
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(239, 68, 68, 0.22)',
            animation: 'modalPopUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            zIndex: 100000
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#ef4444',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              margin: '0 auto 1.5rem auto'
            }}>
              ⚠️
            </div>
            
            <h3 style={{
              fontSize: '1.4rem',
              fontWeight: '700',
              color: 'var(--text-primary)',
              marginBottom: '0.75rem'
            }}>
              Delete Record
            </h3>
            
            <p style={{
              fontSize: '0.95rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.5',
              marginBottom: '2rem'
            }}>
              Are you sure you want to delete this record? This action cannot be undone.
            </p>

            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center'
            }}>
              <button 
                type="button" 
                onClick={() => setDeleteConfirm({ isOpen: false, item: null })} 
                className="btn btn-secondary" 
                style={{ 
                  flex: 1, 
                  padding: '0.8rem', 
                  borderRadius: '12px',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={confirmDelete} 
                className="btn btn-danger" 
                style={{ 
                  flex: 1, 
                  padding: '0.8rem', 
                  borderRadius: '12px',
                  fontWeight: '600',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: '#fff',
                  border: 'none'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Success / Delete Toast Notification Popup */}
      {toast && (
        <ToastNotification toast={toast} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default CrudPage;
