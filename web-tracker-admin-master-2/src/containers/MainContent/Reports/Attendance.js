import { useEffect, useState } from 'react';
import AUX from '../../../hoc/Aux_';
import { Button } from 'reactstrap';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAttendance,
  getAttendanceCSV,
  getAttendanceXLSX,
  getMember,
} from '../../../redux/MainAction';
import moment from 'moment';
import { FaFileCsv } from 'react-icons/fa';
import { downloadXLS, downloadCSV } from '../../../helpers/helpers';
import Select from 'react-select';
import { toast } from 'react-toastify';

const Attendance = () => {
  const dispatch = useDispatch();
  const list = useSelector((state) => state?.Webtracker?.reportsAttendance);
  const emp = useSelector((state) => state.Webtracker.member);
  const [apiCalls, setApiCalls] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const dateNew = new Date();

  const [filters, setFilters] = useState({
    employeeIds: [],
    projectIds: '',
    teamIds: '',
    date: moment(dateNew).format('YYYY-MM-DD'),
  });

  const onChangeFilter = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const dispatchCalls = (data) => {
    dispatch(getAttendance(data));
  };

  useEffect(() => {
    getList();
  }, []);

  const getList = () => {
    // const data = {
    //   date: filters?.date,
    // };
    // dispatchCalls(data);
    dispatch(getMember());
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

  const handleApply = (e) => {
    e.preventDefault();
    if (filters?.employeeIds?.length === 0) {
      toast.error('Please select at least one member to see the reports');
      return;
    }

    setApiCalls(true);
    const payload = {
      // "entityType": 'CONTRACT',
    };

    if (filters?.employeeIds?.length > 0) {
      payload.employeeIds = filters.employeeIds;
    }

    if (filters?.date !== '') {
      payload.date = filters.date;
    } else {
      const data = {
        date: filters?.date,
      };
      // dispatch(getAttendance(data));
    }
    dispatchCalls(payload);
    setShowReset(true);
  };

  const handleReset = () => {
    const data = {
      date: moment(dateNew).format('YYYY-MM-DD'),
    };
    // dispatchCalls(data);
    setShowReset(false);
    setFilters({
      employeeIds: [],
      projectIds: '',
      teamIds: '',
      date: moment(dateNew).format('YYYY-MM-DD'),
    });
  };

  async function downloadCSVHandler(isCSV) {
    const payload = {};

    if (filters?.employeeIds?.length > 0) {
      payload.employeeIds = filters.employeeIds;
    }

    if (filters?.date !== '') {
      payload.date = filters.date;
    }

    if (isCSV) {
      const csv = await dispatch(getAttendanceCSV(payload));
      downloadCSV(csv, 'Attendance');
    } else {
      const xlsx = await dispatch(getAttendanceXLSX(payload));
      downloadXLS(xlsx, 'Attendance');
    }
  }

  return (
    <AUX>
      <div className="page-content-wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="row">
                <div className="col-12">
                  <div className="card ">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center ">
                        <div
                          className="d-flex justify-content-start align-items-center"
                          style={{ gap: '10px' }}
                        >
                          <p className="text-muted mt-2">Filter by :</p>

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
                                placeholder="Select Members"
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
                          </div>

                          <div
                            className="d-flex align-items-center font-14 ml-2"
                            style={{ gap: '5px' }}
                          >
                            <input
                              type="date"
                              className="form-control font-14"
                              name="date"
                              value={filters?.date}
                              onChange={onChangeFilter}
                            />
                          </div>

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
                </div>
              </div>
              <div className="card ">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center m-b-20">
                    <div className="mr-3">
                      Note : The attendance will be updated after the activity
                      is ended.
                    </div>
                    <div
                      className="d-flex justify-content-end  "
                      style={{ gap: '6px' }}
                    >
                      <div className="d-flex">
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
                  </div>

                  <table
                    id="datatable"
                    className="table  dt-responsive nowrap table-vertical"
                    width="100%"
                    cellspacing="0"
                  >
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>User Name</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Last Activity Time</th>
                        <th>Total</th>
                        <th>Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apiCalls ? (
                        list?.length > 0 ? (
                          list?.map((att, idx) => {
                            const track = att?.trackedTime;
                            const hours = Math.floor(track / 3600);
                            const minute = Math.floor((track % 3600) / 60);
                            const convertSeconds = (seconds) => {
                              const hours = Math.floor(seconds / 3600);
                              const minutes = Math.floor((seconds % 3600) / 60);
                              return `${hours}h ${minutes}m`;
                            };

                            return (
                              <tr>
                                <td className="product-list-img">
                                  <img
                                    src="assets/images/products/1.jpg"
                                    className="img-fluid"
                                    alt="tbl"
                                  />
                                </td>
                                <td>
                                  <h6 className="mt-0">
                                    {att?.user?.firstName} {att?.user?.lastName}
                                  </h6>
                                </td>
                                <td>
                                  <span>
                                    {moment(att?.startTime).format('h:mm A')}
                                  </span>
                                </td>
                                <td className="text-success">
                                  {moment(att?.endTime).format('h:mm A')}
                                </td>
                                <td>
                                  {hours}h {minute}m
                                </td>
                                <td>{convertSeconds(att?.totalTime)}</td>
                                <td>{att?.activity}%</td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="8" className="text-center">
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
    </AUX>
  );
};

export default Attendance;
