import React, { useEffect, useState } from 'react';
import AUX from '../../../hoc/Aux_';
import AddTimeSheetModal from './AddTimeSheetModal';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import {
  getTimeEditor,
  getTimeSheetMember,
  getTimeSheetTask,
  getTimesheetProject,
  removeTimeSheetEditorEntry,
  updatedTimeSheetEditor, // Add update action
} from '../../../redux/MainAction';
import { Button } from 'reactstrap';

const TimeEditor = () => {
  const dispatch = useDispatch();
  const member = useSelector((state) => state?.Webtracker?.timesheetMember);
  const editor = useSelector((state) => state?.Webtracker?.timeEditor);
  const project = useSelector((state) => state?.Webtracker?.timesheetProject);
  const task = useSelector((state) => state?.Webtracker?.timesheetTask);

  const date = new Date();
  const userID = localStorage.getItem('userId');
  const [filters, setFilters] = useState({
    employeeId: userID,
    date: moment(date).format('YYYY-MM-DD'),
  });

  const [editMode, setEditMode] = useState(null); // Track row being edited
  const [editedData, setEditedData] = useState({}); // Store edited values

  useEffect(() => {
    getList();
    if (filters?.employeeId !== '') {
      const data = {
        employeeId: filters?.employeeId,
        date: moment(filters?.date).format('YYYY-MM-DD'),
      };
      dispatch(getTimeEditor(data));
      const data1 = {
        offset: 0,
        limit: 10,
        employeeId: filters?.employeeId,
      };
      dispatch(getTimeSheetTask(data1));
      dispatch(getTimesheetProject(data1));
    }
  }, [filters]);

  const getList = () => {
    const data = {
      offset: 0,
      limit: 100,
    };
    dispatch(getTimeSheetMember(data));
  };

  const onChangeFilter = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Function to toggle the modal visibility
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const convertSeconds = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h : ${minutes}m : ${secs}s`;
  };

  // Handle edit mode activation
  const handleEdit = (itm) => {
    setEditMode(itm.id);
    setEditedData({
      projectTaskActivityId: itm.id,
      startTime: itm.startTime,
      endTime: itm.endTime,
      projectTaskId: itm.projectTaskId,
      description: itm.description,
    });
  };

  // Handle input changes
  const handleInputChange = (e, field) => {
    let value = e.target.value;
    if (field === 'startTime' || field === 'endTime') {
      value = moment(filters.date + ' ' + value).toISOString();
    }
    setEditedData({ ...editedData, [field]: value });
  };

  // Save changes
  const handleSave = () => {
    dispatch(
      updatedTimeSheetEditor(editedData, filters?.employeeId, filters?.date)
    );
    setEditMode(null);
  };

  const handleRemove = (id) => {
    var dele = {
      projectTaskActivityId: id,
    };
    dispatch(
      removeTimeSheetEditorEntry(dele, filters?.employeeId, filters?.date)
    );
  };

  return (
    <AUX>
      <div className="page-content-wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <AddTimeSheetModal open={isModalOpen} onClose={toggleModal} />
              <div className="card ">
                <div className="d-flex justify-content-between align-items-center m-2">
                  <div className="d-flex justify-content-start align-items-center">
                    <select
                      className="form-control font-14"
                      name="employeeId"
                      value={filters?.employeeId}
                      onChange={onChangeFilter}
                    >
                      {member?.rows?.map((mems, idx) => (
                        <option key={idx} value={mems?.employeeId}>
                          {mems?.user?.firstName} {mems?.user?.lastName}
                        </option>
                      ))}
                    </select>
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
                  </div>
                </div>
                <div className="card-body">
                  <table
                    id="datatable"
                    className="table dt-responsive nowrap table-vertical"
                    width="100%"
                    cellspacing="0"
                  >
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Employee's Timezone</th>
                        <th>Project</th>
                        <th>Task</th>
                        <th>Activity Description</th>
                        <th>Total</th>
                        {/* <th>Actions</th> */}
                      </tr>
                    </thead>
                    <tbody>
                      {editor?.data?.rows?.length > 0 ? (
                        editor?.data?.rows?.map((itm, idx) => (
                          <tr key={itm.id}>
                            <td>
                              {editMode === itm.id ? (
                                <div className="d-flex" style={{ gap: '10px' }}>
                                  <input
                                    type="time"
                                    className="form-control"
                                    value={moment(editedData.startTime).format(
                                      'HH:mm'
                                    )}
                                    onChange={(e) =>
                                      handleInputChange(e, 'startTime')
                                    }
                                  />
                                  -
                                  <input
                                    type="time"
                                    className="form-control"
                                    value={moment(editedData.endTime).format(
                                      'HH:mm'
                                    )}
                                    onChange={(e) =>
                                      handleInputChange(e, 'endTime')
                                    }
                                  />
                                </div>
                              ) : (
                                moment(itm.startTime).format('HH:mm') +
                                ' - ' +
                                moment(itm.endTime).format('HH:mm')
                              )}
                            </td>
                            <td>{itm?.timezone}</td>
                            <td>{itm?.projectTask?.project?.name}</td>
                            <td>
                              {editMode === itm.id ? (
                                <select
                                  className="form-control"
                                  value={editedData.projectTaskId}
                                  onChange={(e) =>
                                    handleInputChange(e, 'projectTaskId')
                                  }
                                >
                                  <option>No Task</option>
                                  {task?.rows?.map((prj, idx) => (
                                    <option key={idx} value={prj?.id}>
                                      {prj?.name}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                itm?.projectTask?.name
                              )}
                            </td>
                            <td>
                              {editMode === itm.id ? (
                                <input
                                  type="text"
                                  className="form-control"
                                  value={editedData.description}
                                  onChange={(e) =>
                                    handleInputChange(e, 'description')
                                  }
                                />
                              ) : (
                                itm?.description
                              )}
                            </td>
                            <td>{convertSeconds(itm?.totalTime)}</td>
                            {/* <td>
                              {editMode === itm.id ? (
                                <div>
                                  <Button
                                    size="sm"
                                    color="success"
                                    onClick={handleSave}
                                  >
                                    Save Changes
                                  </Button>
                                  <i
                                    className="fa fa-trash text-danger font-20 ml-3 Edit_Icons"
                                    style={{ cursor: 'pointer' }}
                                    data-toggle="tooltip"
                                    data-placement="top"
                                    title="Delete Entry"
                                    onClick={() => handleRemove(itm?.id)}
                                  ></i>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  color="warning"
                                  onClick={() => handleEdit(itm)}
                                >
                                  Update
                                </Button>
                              )}
                            </td> */}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center">
                            No Records found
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

export default TimeEditor;
