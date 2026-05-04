import { Message, User } from '../models/index.js';

export const messageService = {
  async getMessagesByMeeting(meetingId) {
    return await Message.findAll({
      where: { meetingId },
      include: [
        {
          model: User,
          as: 'sender',
        },
      ],
      order: [['createdAt', 'ASC']],
    });
  },

  async sendMessage(data) {
    const { senderId, meetingId, text } = data;
    const message = await Message.create({ senderId, meetingId, text });
    return await Message.findByPk(message.id, {
      include: [{ model: User, as: 'sender' }],
    });
  },
};
