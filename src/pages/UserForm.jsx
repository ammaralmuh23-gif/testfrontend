import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { authService } from '../services/authService';

const UserForm = ({ mode = 'edit' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = authService.getUserFromStorage();
  
  // ⭐⭐ تحويل ID إلى رقم ⭐⭐
  const userId = id ? parseInt(id) : null;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (mode === 'edit' && userId) {
      loadUser();
    }
    
    // ⭐⭐ إضافة animation بأمان ⭐⭐
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }`
    ;
    document.head.appendChild(styleTag);
    
    // تنظيف عند unmount
    return () => {
      document.head.removeChild(styleTag);
    };
  }, [userId, mode]);

  const loadUser = async () => {
    try {
      console.log('🔄 جاري تحميل بيانات المستخدم ID:', userId);
      
      const result = await userService.getAllUsers();
      
      if (result.success) {
        console.log('📊 عدد المستخدمين:', result.users.length);
        console.log('🔍 البحث عن المستخدم رقم:', userId);
        
        // البحث عن المستخدم
        const user = result.users.find(u => u.id === userId);
        
        if (user) {
          console.log('✅ وجد المستخدم:', user);
          setFormData({
            name: user.name,
            email: user.email,
            password: '',
            confirmPassword: '',
            role: user.role
          });
        } else {
          setError(`المستخدم غير موجود (ID: ${userId})`);
          console.log('❌ جميع IDs:', result.users.map(u => u.id));
        }
      }
    } catch (err) {
      console.error('❌ خطأ في تحميل البيانات:', err);
      setError(err.message || 'حدث خطأ في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // التحقق من البيانات
    if (!formData.name.trim()) {
      setError('الاسم مطلوب');
      return;
    }
    if (!formData.email.trim()) {
      setError('البريد الإلكتروني مطلوب');
      return;
    }
    if (mode === 'add' && !formData.password) {
      setError('كلمة المرور مطلوبة');
      return;
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('كلمات المرور غير متطابقة');
      return;
    }

    setSaving(true);

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      };

      if (formData.password) {
        userData.password = formData.password;
      }

      let result;
      if (mode === 'add') {
        result = await authService.register(userData);
      } else {
        // ⭐⭐ استخدام userId بعد التحويل ⭐⭐
        result = await userService.updateUser(userId, userData);
      }

      if (result.success) {
        setSuccess(`تم ${mode === 'add' ? 'إضافة' : 'تحديث'} المستخدم بنجاح`);
        setTimeout(() => {
          navigate('/users');
        }, 1500);
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('❌ خطأ في الحفظ:', err);
      setError(err.message || 'حدث خطأ في حفظ البيانات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p>جاري تحميل البيانات...</p>
        <p>ID: {userId}</p>
      </div>
    );
  }
return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>
          {mode === 'add' ? 'إضافة مستخدم جديد' :` تعديل بيانات المستخدم (ID: ${userId})`}
        </h2>

        {error && (
          <div style={styles.error}>
            <strong>❌ خطأ:</strong> {error}
          </div>
        )}

        {success && (
          <div style={styles.success}>
            <strong>✅ نجاح:</strong> {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>الاسم الكامل</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>البريد الإلكتروني</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              required
              disabled={mode === 'edit'}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>كلمة المرور</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              placeholder={mode === 'edit' ? 'اتركها فارغة إذا كنت لا تريد التغيير' : 'أدخل كلمة المرور'}
            />
            {mode === 'edit' && (
              <small style={{ color: '#6c757d', display: 'block', marginTop: '5px' }}>
                اتركها فارغة للحفاظ على كلمة المرور الحالية
              </small>
            )}
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>تأكيد كلمة المرور</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              style={styles.input}
              placeholder="أعد إدخال كلمة المرور"
            />
          </div>

          {currentUser?.role === 'admin' && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>الدور</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="user">👤 مستخدم</option>
                <option value="admin">👑 مسؤول</option>
              </select>
            </div>
          )}

          <div style={styles.buttons}>
            <button
              type="button"
              onClick={() => navigate('/users')}
              style={styles.cancelButton}
              disabled={saving}
            >
              ↩️ إلغاء والعودة
            </button>

            <button
              type="submit"
              style={styles.submitButton}
              disabled={saving}
            >
              {saving ? '⏳ جاري الحفظ...' : (mode === 'add' ? '➕ إضافة' : '💾 تحديث')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px'
  },
  card: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '500px'
  },
  title: {
    textAlign: 'center',
color: '#333',
    marginBottom: '25px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#555',
    fontWeight: '500',
    fontSize: '15px'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    boxSizing: 'border-box',
    transition: 'border 0.3s'
  },
  select: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    backgroundColor: 'white'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '15px',
    borderRadius: '6px',
    marginBottom: '20px',
    border: '1px solid #f5c6cb'
  },
  success: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '15px',
    borderRadius: '6px',
    marginBottom: '20px',
    border: '1px solid #c3e6cb'
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#666'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #007bff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 20px'
  },
  buttons: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '25px',
    gap: '15px'
  },
  cancelButton: {
    padding: '12px 25px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    flex: 1
  },
  submitButton: {
    padding: '12px 25px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    flex: 1
  }
};

export default UserForm;