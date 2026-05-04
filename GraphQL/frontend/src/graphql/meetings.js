import { gql } from '@apollo/client';

export const GET_MEETINGS = gql`
  query GetMeetings {
    getAllMeetings {
      id
      meetingCode
      title
      description
      status
      date
      time
    }
  }
`;

export const CREATE_MEETING = gql`
  mutation CreateMeeting($title: String!, $date: String!, $time: String!, $description: String) {
    createMeeting(title: $title, date: $date, time: $time, description: $description) {
      id
      meetingCode
      title
    }
  }
`;
