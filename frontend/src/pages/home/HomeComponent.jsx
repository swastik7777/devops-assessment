import React, { useEffect, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openDrawer } from "../../app/slices/drawerSlice";
import AnnualTarget from "../../components/annual-target/AnnualTarget";
import Drawer from "../../components/drawer/Drawer";
import OverallSubmission from "../../components/annual-target/OverallSubmission";
import TopContributorContainer from "../../components/top-contributors/TopContributorContainer";
import SubmitActivityForm from "../../components/activity-forms/SubmitActivityForm";
import LeaderboardContainer from "../../components/leaderboard/LeaderboardContainer";
import {
  getCompanyDetails,
  getLeaderboardDetails,
  getTopContributorsDetails,
} from "../../app/slices/companySlice";
const HomeComponent = () => {
  const dispatch = useDispatch();
  const isHeaderDrawerOpen = useSelector((state) => state.drawer.isHeaderOpen);
  const companyData = useSelector((state) => state.companyDetails.data);

  const leaderboardData = useSelector(
    (state) => state.companyDetails.leaderboardData
  );
  const topContributorData = useSelector(
    (state) => state.companyDetails.topContributorsData
  );

  const [timeFrame, setTimeFrame] = useState("month");

  const getAPICalls = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(getCompanyDetails()),
        dispatch(getLeaderboardDetails()),
        dispatch(getTopContributorsDetails(timeFrame)),
      ]);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  }, [dispatch]);

  const exampleMetrics = companyData?.activities;
  useEffect(() => {
    getAPICalls();
  }, [getAPICalls]);
  useEffect(() => {
    dispatch(getTopContributorsDetails(timeFrame));
  }, [timeFrame]);
  return (
    <>
      <div className="min-h-screen bg-gray-900 text-white p-4 lg:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="">
            <TopContributorContainer
              setTimeFrame={setTimeFrame}
              timeFrame={timeFrame}
              contributors={topContributorData?.contributors}
            />
          </div>
          <div className="">
            <AnnualTarget
              totalPoints={companyData.target_points}
              achievedPoints={companyData.achieved_points}
              requiredMonthlyPoints={parseInt(
                companyData.monthly_required_points
              )}
              onSubmitActivity={() => {
                dispatch(openDrawer());
              }}
            />
            {!isHeaderDrawerOpen && (
              <Drawer>
                <SubmitActivityForm />
              </Drawer>
            )}
          </div>
          <div className="lg:row-span-2 md:row-span-1 sm:col-span-3 md:col-span-2 lg:col-span-1">
            <OverallSubmission metrics={exampleMetrics} />
          </div>
          <div className="lg:col-span-2 md:col-span-3">
            <LeaderboardContainer />
          </div>
        </div>
      </div>
    </>
  );
};

export default HomeComponent;
