import { Flex } from "@chakra-ui/react";
import TaskList from "@/components/tasks/TaskList";
import { useQuery, useSubscription } from "@apollo/client";
import { GetUserProfile } from "@/graphql/queries";
import { useEffect } from "react";
import { logout, userInfo } from "@/redux-toolkit/reducers/authSlice";
import { useDispatch } from "react-redux";
import { UserUpdated } from "@/graphql/subscriptions";

const Authenticated = () => {
  const { loading, error, data } = useQuery(GetUserProfile, {
    variables: {},
    fetchPolicy: "no-cache",
  });

  const dispatch = useDispatch();

  useEffect(() => {
    let isSubscribed = true;
    if (!loading && data && isSubscribed) {
      dispatch(userInfo(data.me));
    }

    if (error && ["noAuthToken", "jwtExpired"].includes(error.message)) {
      dispatch(logout(false));
    }
    return () => {
      isSubscribed = false;
    };
  }, [data, dispatch, loading, error]);

  // Subscription for updating a user
  useSubscription(UserUpdated, {
    onData: (res) => {
      if (res.data?.data?.userUpdated.id === data?.me.id) {
        dispatch(userInfo(res.data.data.userUpdated));
      }
    },
  });

  return (
    <Flex>
      <TaskList />
    </Flex>
  );
};

export default Authenticated;
