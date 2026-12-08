import {
  listAllUsers,
  createUserByAdmin,
  deleteUserByAdmin,
} from '../services/adminUser.service.js';
import { checkName, checkEmail, checkNewPassword, firstError } from '../validation.js';
import { sendError } from '../errors.js';

export async function getUsers(req, res) {
  try {
    const { page = 1, perPage = 10, search = '' } = req.query;
    const result = await listAllUsers({ page, perPage, search });
    return res.json(result);
  } catch (err) {
    console.error('[ADMIN GET USERS]', err);
    return sendError(res, err);
  }
}

export async function addUser(req, res) {
  const { email, fullName, password, sendInvite = true } = req.body || {};

  const checks = [checkName(fullName), checkEmail(email)];
  if (!sendInvite) checks.push(checkNewPassword(password));

  const problem = firstError(...checks);
  if (problem) return res.status(400).json({ message: problem });

  try {
    const user = await createUserByAdmin({
      email,
      fullName,
      password,
      sendInvite: Boolean(sendInvite),
    });

    return res.status(201).json({
      message: sendInvite
        ? 'User added and invitation email sent!'
        : 'User created successfully!',
      user,
    });
  } catch (err) {
    console.error('[ADMIN ADD USER]', err);
    return sendError(res, err);
  }
}

export async function removeUser(req, res) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: 'User ID is required.' });

  try {
    const result = await deleteUserByAdmin(id);
    return res.json({ message: 'User deleted successfully.', ...result });
  } catch (err) {
    console.error('[ADMIN DELETE USER]', err);
    return sendError(res, err);
  }
}