import { Meeting, MeetingUser, User } from '../models/index.js';

export const meetingService = {
  async getAllMeetings() {
    return await Meeting.findAll({
      include: [
        {
          model: MeetingUser,
          include: [User],
        },
      ],
    });
  },

  async getMeetingById(id) {
    return await Meeting.findByPk(id, {
      include: [
        {
          model: MeetingUser,
          include: [User],
        },
      ],
    });
  },

  async createMeeting(data) {
    // Generates a random meeting code if not provided
    if (!data.meetingCode) {
      data.meetingCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    }
    return await Meeting.create(data);
  },

  async addUserToMeeting(meetingId, userId, role = 'participant') {
    const meeting = await Meeting.findByPk(meetingId);
    const user = await User.findByPk(userId);
    if (!meeting || !user) throw new Error('Meeting or User not found');

    return await MeetingUser.create({
      meetingId,
      userId,
      role,
    });
  },
};
