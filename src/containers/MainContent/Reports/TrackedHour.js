/* eslint-disable no-unused-expressions */
import { useEffect, useState } from 'react';
import AUX from '../../../hoc/Aux_';
import { Button } from 'reactstrap';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getMember,
  getProjects,
  getShareReport,
  getTrackedHours,
  getTrackedHoursCSV,
  getTrackedHoursXLSX,
} from '../../../redux/MainAction';
import { FaFileCsv, FaFileExcel } from 'react-icons/fa';
import { downloadXLS, downloadCSV } from '../../../helpers/helpers';
import moment from 'moment';
import { toast } from 'react-toastify';
import { getDeployedUrl } from '../../../Constant';
import Select from 'react-select';
import PageLoader from '../../../components/HOC/PageLoader';

// Function to convert time in seconds to mm:ss format
const convertTimeToHM = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h : ${minutes}m`; // Format as mm:ss
};

const TrackedHour = () => {
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const trackHour = useSelector(
    (state) => state?.Webtracker?.reportsTrackedHours
  );
  const [apiCalls, setApiCalls] = useState(false);
  const emp = useSelector((state) => state.Webtracker.member);
  const prj = useSelector((state) => state.Webtracker.projects);

  const [hours, setHours] = useState('HOURS');
  const [dateRange, setDateRange] = useState('today');

  const [showReset, setShowReset] = useState(false);
  const [viewDate, setViewDate] = useState([]);
  const [filteredRecored, setFilteredRecord] = useState([]);

  const getWeekDates = (weekOffset = 0) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysOffset = [1, 2, 3, 4, 5, 6, 0];

    today.setDate(today.getDate() - dayOfWeek + daysOffset[0]);

    today.setDate(today.getDate() + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      return formatDate(date);
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' }; // You can customize this format
    return date.toLocaleDateString('en-US', options);
  };

  let weekDates = getWeekDates();

  const today = new Date();

  const dayOfWeek = today.getDay();
  const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const monday = new Date(today);
  monday.setDate(today.getDate() - diff);
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + diff);

  const [filters, setFilters] = useState({
    employeeIds: [],
    projectIds: '',
    teamIds: '',
    data: hours,
    startDate: moment(monday).format('YYYY-MM-DD'),
    endDate: moment(today).format('YYYY-MM-DD'),
  });

  const onChangeFilter = (event) => {
    const { name, value } = event.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleDateRangeChange = (e) => {
    const value = e.target.value;
    setDateRange(value);
    let start, end;
    const today = new Date();
    switch (value) {
      case 'today':
        start = end = today;
        break;
      case 'last7days':
        end = today;
        start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'last30days':
        end = today;
        start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'last2months':
        end = today;
        start = new Date(
          today.getFullYear(),
          today.getMonth() - 2,
          today.getDate()
        );
        break;
      // case 'last6months':
      //   end = today;
      //   start = new Date(
      //     today.getFullYear(),
      //     today.getMonth() - 6,
      //     today.getDate()
      //   );
      //   break;
      case 'custom':
        return;
      default:
        return;
    }
    setFilters((prev) => ({
      ...prev,
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    }));
  };

  const handleEmployeeChange = (selectedOptions) => {
    const selectedIds = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];
    setFilters((prevFilters) => ({
      ...prevFilters,
      employeeIds: selectedIds,
    }));
  };

  const employeeOptions =
    emp?.rows?.map((member) => ({
      value: member.id,
      label: `${member.firstName} ${member.lastName}`,
    })) || [];

  const dispatchCalls = async (data) => {
    await dispatch(getTrackedHours(data));
  };

  // useEffect(() => {
  //   getList();
  // }, [hours]);

  useEffect(() => {
    dispatch(getMember());
    dispatch(getProjects());
  }, []);

  const getList = () => {
    const data = {
      entityType: 'CONTRACT',
      durationType: 'DAY',
      data: hours,
      startDate: filters?.startDate || '',
      endDate: filters?.endDate || '',
      ...(filters?.employeeIds?.length > 0
        ? { employeeIds: filters.employeeIds }
        : {}),
      ...(filters?.projectIds ? { projectIds: [filters?.projectIds] } : {}),
    };
    dispatchCalls(data);
  };

  useEffect(() => {
    // if(dateRange==='custom'){
    const flsDate = trackHour?.map((itm) => {
      return itm?.dates;
    })[0];
    const flsRecord = trackHour?.map((itm) => {
      return {
        member: `${itm?.user?.firstName} ${itm?.user?.lastName}`,
        projectName: itm?.project?.name,
        dates: itm?.dates,
        totalTime: convertTimeToHM(itm?.totalTime),
        totalAmount: itm?.totalAmount,
        method: itm?.method,
      };
    });
    setViewDate(flsDate);
    setFilteredRecord(flsRecord);
    // }
  }, [trackHour, dateRange]);

  const handleApply = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (filters?.employeeIds?.length === 0) {
      toast.error('Please select at least one member to see the reports');
      return;
    }

    setApiCalls(true);
    if (filters?.startDate && filters?.endDate) {
      const startDate = moment(filters.startDate);
      const endDate = moment(filters.endDate);

      if (startDate.isAfter(endDate)) {
        toast.error('Start date cannot be greater than End date', {
          position: 'top-right',
        });
        setApiCalls(false);
        return;
      }
    }

    const payload = {
      entityType: 'CONTRACT',
      durationType: 'DAY',
      data: hours,
    };

    if (filters?.employeeIds?.length > 0) {
      payload.employeeIds = filters.employeeIds;
    }

    if (filters?.projectIds !== '') {
      payload.projectIds = [filters.projectIds];
    }
    if (filters?.startDate) {
      payload.startDate = filters.startDate;
    }

    if (filters?.endDate) {
      payload.endDate = filters.endDate;
    }

    await dispatchCalls(payload);
    setShowReset(true);
    setIsLoading(false);
  };

  const handleCopy = async () => {
    const payload = {
      entityType: 'CONTRACT',
      durationType: 'DAY',
      data: hours,
    };

    if (filters?.employeeIds?.length > 0) {
      payload.employeeIds = filters.employeeIds;
    }

    if (filters?.projectIds !== '') {
      payload.projectIds = [filters.projectIds];
    }
    if (filters?.startDate) {
      payload.startDate = filters.startDate;
    }

    if (filters?.endDate) {
      payload.endDate = filters.endDate;
    }

    const share = await dispatch(getShareReport(payload));
    const linkValue = `${getDeployedUrl()}/tracked-hours-reports/sharing/${share?.token}`;
    navigator.clipboard
      .writeText(linkValue)
      .then(() => {
        toast.success('Link copied to clipboard!', {
          position: 'top-right',
        });
      })
      .catch((err) => {
        console.error('Failed to copy the text: ', err);
      });
  };

  const handleReset = (e) => {
    e.preventDefault();
    const data = {
      entityType: 'CONTRACT',
      durationType: 'DAY',
      data: hours,
      startDate: moment(monday).format('YYYY-MM-DD'),
      endDate: moment(today).format('YYYY-MM-DD'),
    };
    // dispatchCalls(data);
    setShowReset(false);
    setFilters({
      employeeIds: [],
      projectIds: '',
      teamIds: '',
      startDate: moment(monday).format('YYYY-MM-DD'),
      endDate: moment(today).format('YYYY-MM-DD'),
    });
    setDateRange('thisWeek');
  };

  const dateActivityLevel = (idx, value) =>
    `${convertTimeToHM(value[idx]?.totalTime)}`;

  async function downloadCSVHandler(isCSV) {
    setIsLoading(true);
    const payload = {
      entityType: 'CONTRACT',
      durationType: 'DAY',
      data: hours,
    };

    if (filters?.employeeIds?.length > 0) {
      payload.employeeIds = filters.employeeIds;
    }

    if (filters?.projectIds !== '') {
      payload.projectIds = [filters.projectIds];
    }
    if (filters?.startDate) {
      payload.startDate = filters.startDate;
    }

    if (filters?.endDate) {
      payload.endDate = filters.endDate;
    }

    if (isCSV) {
      const csv = await dispatch(getTrackedHoursCSV(payload));
      downloadCSV(csv, 'Tracked Hour Report');
    } else {
      const xlsx = await dispatch(getTrackedHoursXLSX(payload));
      downloadXLS(xlsx, 'Tracked Hour Report');
    }
    setIsLoading(false);
  }

  return (
    <PageLoader isLoading={isLoading}>
      <AUX>
        <div className="page-content-wrapper">
          <div className="container-fluid">
            <h5 className="text-muted"></h5>
            <div className="row">
              <div className="col-12">
                <div className="row">
                  <div className="col-12">
                    <div className="card m-b-20">
                      <div className="d-flex flex-column card-body">
                        <div
                          className="d-flex justify-content-start align-items-start"
                          style={{ gap: '10px' }}
                        >
                          <p className="text-muted mt-2 text-nowrap">
                            Filter by :
                          </p>

                          <div className="mb-3">
                            <div className="d-flex mb-2">
                              <div className="fillSelect">
                                <i className="mdi mdi-briefcase font-20 fillIcon"></i>
                                <select
                                  className="form-control font-14"
                                  name="projectIds"
                                  value={filters?.projectIds}
                                  onChange={onChangeFilter}
                                >
                                  <option value="">All Projects</option>
                                  {prj?.rows?.map((mems, idx) => (
                                    <option key={idx} value={mems?.id}>
                                      {mems?.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="fillSelect">
                                <select
                                  className="form-control font-14"
                                  value={dateRange}
                                  onChange={handleDateRangeChange}
                                >
                                  <option value="custom">Custom Date</option>
                                  <option value="today">Today</option>
                                  <option value="thisWeek">This Week</option>
                                  <option value="last7days">Last 7 Days</option>
                                  <option value="last30days">
                                    Last 30 Days
                                  </option>
                                  <option value="last2months">
                                    Last 2 Months
                                  </option>
                                  {/* <option value="last6months">Last 6 Months</option> */}
                                </select>
                              </div>

                              {dateRange === 'custom' && (
                                <div
                                  className="d-flex align-items-center font-14 ml-2"
                                  style={{ gap: '5px' }}
                                >
                                  <input
                                    type="date"
                                    className="form-control font-14"
                                    name="startDate"
                                    value={filters?.startDate}
                                    onChange={onChangeFilter}
                                    max={moment().format('YYYY-MM-DD')}
                                  />
                                  to
                                  <input
                                    type="date"
                                    className="form-control font-14"
                                    name="endDate"
                                    value={filters?.endDate}
                                    onChange={onChangeFilter}
                                    max={moment().format('YYYY-MM-DD')}
                                  />
                                </div>
                              )}
                            </div>

                            <div
                              className="d-flex align-items-start"
                              style={{ gap: '0.8rem' }}
                            >
                              <div className="fillSelect">
                                <i className="mdi mdi-account-multiple-outline font-20 fillIcon"></i>
                                <Select
                                  isMulti
                                  value={employeeOptions.filter((option) =>
                                    filters.employeeIds.includes(option.value)
                                  )}
                                  onChange={handleEmployeeChange}
                                  options={employeeOptions}
                                  placeholder="All Members"
                                  className="react-select-container"
                                  classNamePrefix="react-select"
                                  isClearable
                                  styles={{
                                    control: (provided) => ({
                                      ...provided,
                                      minHeight: '35px',
                                      height: '35px',
                                      fontSize: '14px',
                                      minWidth: '200px',
                                      minWidth: '260px',
                                      border: '1px solid #ced4da',
                                    }),
                                    valueContainer: (provided) => ({
                                      ...provided,
                                      height: '33px',
                                      padding: '0 4px',
                                      overflowY: 'auto',
                                    }),
                                    indicatorsContainer: (provided) => ({
                                      ...provided,
                                      height: '33px',
                                    }),
                                    multiValue: (provided) => ({
                                      ...provided,
                                      backgroundColor: '#e9ecef',
                                    }),
                                    multiValueLabel: (provided) => ({
                                      ...provided,
                                      fontSize: '12px',
                                    }),
                                    indicatorsContainer: (provided) => ({
                                      ...provided,
                                      height: '34px',
                                      padding: '0 4px',
                                    }),
                                  }}
                                />
                              </div>

                              <div className="d-flex" style={{ gap: '10px' }}>
                                <Button
                                  className="d-flex align-items-center justify-content-center"
                                  style={{ padding: '6px 14px' }}
                                  size="sm"
                                  color="primary"
                                  onClick={handleApply}
                                >
                                  <i className="ion-ios7-search font-20"></i>
                                </Button>

                                {showReset ? (
                                  <Button
                                    className="d-flex align-items-center justify-content-center"
                                    style={{ padding: '6px 13px' }}
                                    size="sm"
                                    color="danger"
                                    onClick={handleReset}
                                  >
                                    <i className="mdi mdi-close font-20"></i>
                                  </Button>
                                ) : (
                                  ''
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <span>
                          <b>Note :</b> All records are displayed based on the
                          timezone set by the admin.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="card ">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center m-b-20">
                      <div className="">
                        <Button
                          size="sm"
                          color={hours === 'HOURS' ? 'dark' : 'light'}
                          onClick={() => setHours('HOURS')}
                        >
                          Hours
                        </Button>
                        <Button
                          size="sm"
                          color={hours === 'AMOUNT' ? 'dark' : 'light'}
                          onClick={() => setHours('AMOUNT')}
                        >
                          Amount
                        </Button>
                      </div>
                      <div className="d-flex">
                        <Button
                          outline
                          color="purple"
                          size="sm"
                          className="mr-2 d-flex align-items-center"
                          onClick={handleCopy}
                        >
                          <i className="mdi mdi-share-variant  mr-2"></i> Share
                          Report
                        </Button>
                        <Link to="/schedule-reports">
                          <Button
                            outline
                            color="indigo"
                            size="sm"
                            className="mr-2 d-flex align-items-center"
                          >
                            <i className="mdi mdi-plus mr-2"></i> Schedule
                            Report
                          </Button>
                        </Link>
                        <Button
                          color="success"
                          size="sm"
                          className="mr-2 d-flex align-items-center"
                          onClick={() => downloadCSVHandler(true)}
                        >
                          <FaFileCsv className="mr-1" /> CSV
                        </Button>
                        {/* <Button
                        color="primary"
                        size="sm"
                        className="d-flex align-items-center"
                        onClick={() => downloadCSVHandler()}
                      >
                        <FaFileExcel className="mr-1" /> XLSX
                      </Button> */}
                      </div>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table
                        id="datatable"
                        className="table dt-responsive nowrap table-vertical"
                        width="100%"
                        cellSpacing="0"
                      >
                        <thead>
                          <tr>
                            <th className="text-nowrap">Member</th>
                            <th className="text-nowrap">Project</th>
                            <th className="text-nowrap">Method</th>
                            {viewDate?.length > 0
                              ? viewDate?.map((itm) => (
                                  <th className="text-nowrap">{itm?.date}</th>
                                ))
                              : ''}
                            <th className="text-nowrap">Total time</th>
                            {hours !== 'HOURS' ? (
                              <th className="text-nowrap">Total Amount</th>
                            ) : (
                              ''
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {apiCalls ? (
                            filteredRecored?.length > 0 ? (
                              filteredRecored?.map((item, idx) => {
                                return (
                                  <tr key={idx}>
                                    <td>
                                      <div className="text-nowrap">
                                        <span className="border rounded p-1 text-white bg-info text-uppercase">
                                          {item?.member.charAt(0)}
                                        </span>
                                        <span className="ml-1">
                                          {item?.member}{' '}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="text-nowrap">
                                      {item?.projectName}
                                    </td>
                                    <td className="text-nowrap">
                                      {item?.method}
                                    </td>
                                    {item &&
                                      Array.from(
                                        { length: item?.dates?.length },
                                        (_, idx) =>
                                          dateActivityLevel(idx, item?.dates)
                                      )?.map((data, index) => (
                                        <td className="text-nowrap" key={index}>
                                          {data}
                                        </td>
                                      ))}
                                    <td className="text-nowrap">
                                      {item?.totalTime}
                                    </td>
                                    {
                                      <td className="text-nowrap">
                                        {item?.totalAmount?.toFixed(2)}
                                      </td>
                                    }
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td colSpan="10" className="text-center">
                                  No Records Found
                                </td>
                              </tr>
                            )
                          ) : (
                            <tr>
                              <td colSpan="10" className="text-center">
                                Please click on the search button.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AUX>
    </PageLoader>
  );
};

export default TrackedHour;
