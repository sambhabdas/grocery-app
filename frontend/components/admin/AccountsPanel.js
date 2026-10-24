import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { formatWhen } from '../../lib/catalog';
import { apiError, deleteAccount, fetchUsers, updateAccount } from '../../lib/storeApi';

export default function AccountsPanel() {
  const { data: session } = useSession();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!session?.accessToken) {
      setLoading(false);
      setError('Sign out and log in again to manage accounts');
      return;
    }
    setLoading(true);
    fetchUsers(session.accessToken)
      .then((data) => {
        setUsers(data);
        setError('');
      })
      .catch((err) => setError(apiError(err, 'Could not load accounts')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [session?.accessToken]);

  const changeRole = async (user, role) => {
    setError('');
    try {
      const updated = await updateAccount(user.id, { role }, session.accessToken);
      setUsers((current) => current.map((item) => (item.id === user.id ? updated : item)));
    } catch (err) {
      setError(apiError(err, 'Could not update the account'));
    }
  };

  const remove = async (user) => {
    if (!window.confirm(`Delete ${user.email}?`)) return;
    setError('');
    try {
      await deleteAccount(user.id, session.accessToken);
      setUsers((current) => current.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(apiError(err, 'Could not delete the account'));
    }
  };

  if (loading) {
    return <div className="flex justify-center py-16"><div className="spinner" /></div>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Customer accounts and who can open this admin panel.</p>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="card overflow-hidden">
        {users.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-gray-600">No accounts yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {users.map((user) => {
              const isSelf = String(user.id) === String(session?.user?.id);
              return (
                <li key={user.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-sm text-gray-500">
                      {user.email}
                      {user.createdAt ? ` · joined ${formatWhen(user.createdAt)}` : ''}
                      {isSelf ? ' · you' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      className="input-field"
                      value={user.role || 'user'}
                      onChange={(event) => changeRole(user, event.target.value)}
                    >
                      <option value="user">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                    {!isSelf && (
                      <button type="button" onClick={() => remove(user)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600">
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
