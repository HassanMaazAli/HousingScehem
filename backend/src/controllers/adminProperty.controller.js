import {
  listAllProperties,
  deletePropertyByAdmin,
} from '../services/adminProperty.service.js';
import { sendError } from '../errors.js';

export async function getProperties(req, res) {
  try {
    const {
      page = 1,
      perPage = 10,
      search = '',
      purpose = '',
      status = '',
    } = req.query;

    const result = await listAllProperties({
      page,
      perPage,
      search,
      purpose,
      status,
    });

    return res.json(result);
  } catch (err) {
    console.error('[ADMIN GET PROPERTIES]', err);
    return sendError(res, err);
  }
}

export async function removeProperty(req, res) {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: 'Property ID is required.' });
  }

  try {
    const result = await deletePropertyByAdmin(id);
    return res.json({
      message: 'Property deleted successfully.',
      ...result,
    });
  } catch (err) {
    console.error('[ADMIN DELETE PROPERTY]', err);
    return sendError(res, err);
  }
}