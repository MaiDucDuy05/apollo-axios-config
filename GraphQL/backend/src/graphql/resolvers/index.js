import { userService } from '../../services/User.service.js';
import { meetingService } from '../../services/Meeting.service.js';
import { messageService } from '../../services/Message.service.js';
import { authService } from '../../services/Auth.service.js';
import { GraphQLError } from 'graphql';

const resolvers = {
  Query: {
    // User Queries
    getAllUsers: async (_, __, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await userService.getAllUsers();
    },
    getUser: async (_, { id }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await userService.getUserById(id);
    },
    me: async (_, __, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await userService.getUserById(context.user.userId);
    },

    // Meeting Queries
    getAllMeetings: async (_, __, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await meetingService.getAllMeetings();
    },
    getMeeting: async (_, { id }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await meetingService.getMeetingById(id);
    },

    // Message Queries
    getMessagesByMeeting: async (_, { meetingId }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await messageService.getMessagesByMeeting(meetingId);
    },
  },

  Mutation: {
    // Auth Mutations
    register: async (_, { name, email, password }) => {
      return await authService.register({ name, email, password });
    },
    login: async (_, { email, password }) => {
      return await authService.login({ email, password });
    },
    refreshToken: async (_, { token }) => {
      return await authService.refreshToken(token);
    },

    // User Mutations
    createUser: async (_, { name, email, password, imgLink }, context) => {
      // In a real app, only admins might create users like this, or it's public for sign-up
      // Since we have a 'register' mutation, we'll protect this one.
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const data = { name, email, password, imgLink };
      return await userService.createUser(data);
    },
    updateUser: async (_, { id, name, email, imgLink }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const data = { name, email, imgLink };
      return await userService.updateUser(id, data);
    },
    deleteUser: async (_, { id }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await userService.deleteUser(id);
    },

    // Meeting Mutations
    createMeeting: async (_, args, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await meetingService.createMeeting(args);
    },
    addUserToMeeting: async (_, { meetingId, userId, role }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      return await meetingService.addUserToMeeting(meetingId, userId, role);
    },

    // Message Mutations
    sendMessage: async (_, { meetingId, senderId, text }, context) => {
      if (!context.user) {
        throw new GraphQLError('Not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      const data = { meetingId, senderId, text };
      return await messageService.sendMessage(data);
    },
  },
};

export default resolvers;
