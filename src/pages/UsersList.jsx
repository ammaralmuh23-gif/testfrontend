import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { authService } from '../services/authService';

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const currentUser = authService.getUserFromStorage();

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const result = await userService.getAllUsers();
      if (result.success) {
        setUsers(result.users);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ في تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleEdit = (userId) => {
    navigate(`/edit-user/${userId}`);
  };

 const handleDelete = async (userId) => {
  // العثور على المستخدم المراد حذفه
  const userToDelete = users.find(user => user.id === userId);
  
  if (!userToDelete) return;
  
  // ⭐⭐ تحقق إذا كان يحاول حذف نفسه ⭐⭐
  const isSelfDelete = currentUser?.id === userId;
  
  let confirmMessage;
  if (isSelfDelete) {
    confirmMessage = `⚠️ تحذير: أنت على وشك حذف حسابك الخاص!\n\n` +
                  ` 👤 الاسم: ${userToDelete.name}\n `+
                   ` 📧 البريد: ${userToDelete.email}\n `+
                  `  🎯 الدور: ${userToDelete.role === 'admin' ? 'مسؤول' : 'مستخدم'}\n\n `+
                  `  هل أنت متأكد من حذف حسابك؟\n` +
                  `  هذا الإجراء لا يمكن التراجع عنه وسيتم تسجيل خروجك تلقائياً.`;
  } else {
    confirmMessage =` هل أنت متأكد من حذف المستخدم:\n\n` +
                    `👤 الاسم: ${userToDelete.name}\n` +
                  `  📧 البريد: ${userToDelete.email}\n `+
                 `   🎯 الدور: ${userToDelete.role === 'admin' ? 'مسؤول' : 'مستخدم'}`;
  }
  
  if (window.confirm(confirmMessage)) {
    try {
      const result = await userService.deleteUser(userId);
      if (result.success) {
        // إذا كان يحذف نفسه
        if (result.self_delete) {
          alert('✅ تم حذف حسابك بنجاح. سيتم تسجيل خروجك الآن.');
          authService.logout();
          return;
        }
        
        // إذا كان يحذف مستخدم آخر
        setUsers(users.filter(user => user.id !== userId));
        alert(`✅ تم حذف المستخدم "${userToDelete.name}" بنجاح`);
      } else {
        alert(`❌ ${result.message}`);
      }
    } catch (err) {
      alert(`❌ حدث خطأ أثناء الحذف: ${err.message || 'خطأ غير معروف'}`);
    }
  }
};


  const handleLogout = () => {
    authService.logout();
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        جاري تحميل المستخدمين...
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>قائمة المستخدمين</h2>
        <div style={styles.headerActions}>
          <button 
            onClick={loadUsers}
            style={styles.refreshButton}
          >
            تحديث
          </button>
          <button 
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>#</th>
              <th style={styles.th}>الاسم</th>
              <th style={styles.th}>البريد الإلكتروني</th>
              <th style={styles.th}>الدور</th>
              <th style={styles.th}>تاريخ التسجيل</th>
              <th style={styles.th}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.id} style={styles.tr}>
                <td style={styles.td}>{index + 1}</td>
                <td style={styles.td}>{user.name}</td>
                <td style={styles.td}>{user.email}</td>
                <td style={styles.td}>
                  <span style={user.role === 'admin' ? styles.adminBadge : styles.userBadge}>
                    {user.role === 'admin' ? 'مسؤول' : 'مستخدم'}
                  </span>
                </td>
                <td style={styles.td}>
                  {new Date(user.created_at).toLocaleDateString('ar-SA')}
                </td>
                <td style={styles.td}>
                  <button
                    onClick={() => handleEdit(user.id)}
                    style={styles.editButton}
                    disabled={currentUser?.role !== 'admin' && currentUser?.id !== user.id}
                  >
                    تعديل
                  </button>
                  
                  
                   
  {currentUser?.role === 'admin' ? (
    // إذا كان يحاول حذف نفسه
    currentUser?.id === user.id ? (
      <button
        onClick={() => handleDelete(user.id)}
        style={styles.selfDeleteButton}
        title="حذف حسابك الخاص"
      >
        🗑️ حذف نفسي
      </button>
    ) : (
      // إذا كان يحذف مستخدم آخر
      <button
        onClick={() => handleDelete(user.id)}
        style={{
          ...styles.deleteButton,
          backgroundColor: user.role === 'admin' ? '#dc3545' : '#fd7e14'
        }}
        title={`حذف ${user.role === 'admin' ? 'مسؤول' : 'مستخدم'}`}
      >
        🗑️ {user.role === 'admin' ? 'حذف مسؤول' : 'حذف'}
      </button>
    )
  ) : (
    // للمستخدمين العاديين
    <button
      style={styles.disabledButton}
      disabled
      title="لست مسؤولاً"
    >
      ❌ لا صلاحية
    </button>
  )}
</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
{users.length === 0 && !loading && (
        <p style={styles.noData}>لا يوجد مستخدمين</p>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    color: '#333',
  },
  headerActions: {
    display: 'flex',
    gap: '1rem',
  },
  refreshButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  logoutButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: '1.2rem',
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  th: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    textAlign: 'right',
    borderBottom: '2px solid #dee2e6',
    fontWeight: 'bold',
  },
  tr: {
    borderBottom: '1px solid #dee2e6',
  },
  td: {
    padding: '1rem',
    textAlign: 'right',
  },
  adminBadge: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
  },
  userBadge: {
    backgroundColor: '#6c757d',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
  },
  editButton: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    marginRight: '0.5rem',
    cursor: 'pointer',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  noData: {
    textAlign: 'center',
    padding: '2rem',
    color: '#666',
  }
};

export default UsersList;
