import { Request, Response } from 'express';
import { Notification } from '../models';

export const getNotifications = async (req: Request, res: Response) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user!.id },
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    return res.json({ notifications });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch notifications.', error: error.message });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!notification) return res.status(404).json({ message: 'Notification not found.' });

    notification.isRead = true;
    await notification.save();

    return res.json({ message: 'Notification marked as read.', notification });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update notification.', error: error.message });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    await Notification.update({ isRead: true }, { where: { userId: req.user!.id, isRead: false } });
    return res.json({ message: 'All notifications marked as read.' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update notifications.', error: error.message });
  }
};
