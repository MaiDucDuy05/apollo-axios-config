import User from './User.js';
import Meeting from './Meeting.js';
import MeetingUser from './MeetingUser.js';
import Message from './Message.js';

// Associations

// User <-> MeetingUser (1:M)
User.hasMany(MeetingUser, { foreignKey: 'userId' });
MeetingUser.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

// Meeting <-> MeetingUser (1:M)
Meeting.hasMany(MeetingUser, { foreignKey: 'meetingId' });
MeetingUser.belongsTo(Meeting, { foreignKey: 'meetingId', onDelete: 'CASCADE' });

// User <-> Meeting (M:M via MeetingUser)
User.belongsToMany(Meeting, { through: MeetingUser, foreignKey: 'userId' });
Meeting.belongsToMany(User, { through: MeetingUser, foreignKey: 'meetingId' });

// Message (belongs to User as sender and Meeting as target)
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender', onDelete: 'CASCADE' });
User.hasMany(Message, { foreignKey: 'senderId' });

Message.belongsTo(Meeting, { foreignKey: 'meetingId', onDelete: 'CASCADE' });
Meeting.hasMany(Message, { foreignKey: 'meetingId' });

export { User, Meeting, MeetingUser, Message };
