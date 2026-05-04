import { useQuery, useMutation } from '@apollo/client/react';
import { GET_MEETINGS, CREATE_MEETING } from '../graphql/meetings';

export const useMeetings = () => {
  const { loading, error, data, refetch } = useQuery(GET_MEETINGS);
  const [createMeetingMutation] = useMutation(CREATE_MEETING);

  const createMeeting = async (form) => {
    try {
      const result = await createMeetingMutation({
        variables: {
          ...form,
        },
      });
      await refetch();
      return result;
    } catch (err) {
      throw err;
    }
  };

  return {
    meetings: data?.getAllMeetings || [],
    loading,
    error,
    createMeeting,
  };
};
