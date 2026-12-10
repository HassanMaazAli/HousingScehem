import {
  listAllInquiries,
  updateInquiryStatusByAdmin,
  deleteInquiryByAdmin,
} from '../services/adminInquiry.service.js';
import { sendError } from '../errors.js';

export async function getInquiries(req, res) {
  try {
    const { page = 1, perPage = 10, search = '', status = '' } = req.query;

    const result = await listAllInquiries({
      page,
      perPage,
      search,
      status,
    });

    return res.json(result);
  } catch (err) {
    console.error('[ADMIN GET INQUIRIES]', err);
    return sendError(res, err);
  }
}

export async function patchInquiryStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!id) {
    return res.status(400).json({ message: 'Inquiry ID is required.' });
  }

  try {
    const updated = await updateInquiryStatusByAdmin(id, status);
    return res.json({
      message: 'Inquiry status updated.',
      inquiry: updated,
    });
  } catch (err) {
    console.error('[ADMIN UPDATE INQUIRY STATUS]', err);
    return sendError(res, err);
  }
}

export async function removeInquiry(req, res) {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: 'Inquiry ID is required.' });
  }

  try {
    const result = await deleteInquiryByAdmin(id);
    return res.json({
      message: 'Inquiry deleted successfully.',
      ...result,
    });
  } catch (err) {
    console.error('[ADMIN DELETE INQUIRY]', err);
    return sendError(res, err);
  }
}