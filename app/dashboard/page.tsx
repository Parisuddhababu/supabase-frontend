'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function Dashboard() {

  const [user, setUser] = useState<any>(null)
  const [profiles, setProfiles] = useState<any[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  // Fetch profiles
  const fetchProfiles = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')

    if (!error && data) {
      setProfiles(data)
    }
  }

  // Load user + profiles
  useEffect(() => {
    const loadData = async () => {

      const { data } = await supabase.auth.getUser()

      if (data.user) {
        setUser(data.user)
      }

      fetchProfiles()
    }

    loadData()
  }, [])

  // Add profile
  const addProfile = async () => {

    const { error } = await supabase
      .from('profiles')
      .insert([{ name, phone }])

    if (!error) {
      setName('')
      setPhone('')
      fetchProfiles()
    }
  }

  // Update profile
  const updateProfile = async () => {

    const { error } = await supabase
      .from('profiles')
      .update({ name, phone })
      .eq('id', editingId)

    if (!error) {
      setEditingId(null)
      setName('')
      setPhone('')
      fetchProfiles()
    }
  }

  // Delete profile
  const deleteProfile = async (id: number) => {
    console.log('Deleting profile with ID:', id)
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', id)
console.log('Delete error:', error)
    if (!error) {
      fetchProfiles()
    }
  }

  // Logout
  const logout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (

    <div className="p-6">

      <div className="flex justify-between mb-4">

        <h2 className="text-2xl font-bold">Dashboard</h2>

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={logout}
        >
          Logout
        </button>

      </div>

      {user && (
        <div className="mb-4">
          <p><b>Email:</b> {user.email}</p>
        </div>
      )}

      <h3 className="text-xl font-semibold mt-6 mb-3">Add / Edit User</h3>

      <div className="flex gap-3 mb-6">

        <input
          className="border p-2 rounded"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="border p-2 rounded"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {editingId ? (
          <button
            onClick={updateProfile}
            className="bg-green-600 text-white px-4 rounded"
          >
            Update
          </button>
        ) : (
          <button
            onClick={addProfile}
            className="bg-blue-600 text-white px-4 rounded"
          >
            Add
          </button>
        )}

      </div>
      <h3 className="text-xl font-semibold mb-3">Users Table</h3>

      <table className="border w-full">

        <thead className="bg-gray-100">

          <tr>
            <th className="border p-2">ID</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Phone</th>
            <th className="border p-2">Actions</th>
          </tr>

        </thead>

        <tbody>

          {profiles.map((profile) => (

            <tr key={profile.id}>

              <td className="border p-2">{profile.id}</td>
              <td className="border p-2">{profile.name}</td>
              <td className="border p-2">{profile.phone}</td>

              <td className="border p-2 flex gap-2">

                <button
                  className="bg-yellow-500 text-white px-2 py-1 rounded"
                  onClick={() => {
                    setEditingId(profile.id)
                    setName(profile.name)
                    setPhone(profile.phone)
                  }}
                >
                  Edit
                </button>

                <button
                  className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => deleteProfile(profile.id)}
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  )
}