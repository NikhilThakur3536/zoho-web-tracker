import React, { useEffect, useState } from 'react';
import AUX from '../../../../hoc/Aux_';
import { Button } from 'reactstrap';
import { useDispatch, useSelector } from 'react-redux';
import { getTitle } from '../../../../redux/MainAction';
import { AddTitleModel, EditTitleModel } from './AddTitleModel';

const TitleList = () => {
  const dispatch = useDispatch();
  const tmlist = useSelector((state) => state.Webtracker.title);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen1, setIsModalOpen1] = useState(false);

  // Function to toggle the modal visibility
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };
  const toggleModal1 = () => {
    setIsModalOpen1(!isModalOpen1);
  };

  const [tems, setTems] = useState([]);
  const [edit, setEdit] = useState(false);

  useEffect(() => {
    getList();
  }, []);

  const getList = () => {
    var data = {
      offset: 0,
      limit: 10,
    };
    dispatch(getTitle(data));
  };

  useEffect(() => {
    if (tmlist && tmlist.rows) {
      setTems(tmlist?.rows);
    }
  }, [tmlist]);
  // console.log('edit', edit);

  const onGetId = (itm) => {
    setEdit(itm);
    toggleModal1();
  };
  return (
    <AUX>
      <div className="page-content-wrapper">
        <div className="col-12 d-flex align-items-center mb-2 ">
          <h5 className="text-muted col-4">Title List</h5>
          <div className="col-8 d-flex justify-content-end align-items-center">
            <Button className="" size="sm" color="purple" onClick={toggleModal}>
              + Add Title
            </Button>
          </div>
        </div>
        <AddTitleModel open={isModalOpen} onClose={toggleModal} />
        <EditTitleModel
          open1={isModalOpen1}
          onClose1={toggleModal1}
          item={edit}
        />
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="card m-b-20">
                <div className="card-body">
                  <div>
                    <table
                      id="datatable"
                      className="table dt-responsive nowrap table-vertical"
                      width="100%"
                      cellSpacing="0"
                    >
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tems &&
                          tems.map((itm, idx) => (
                            <tr key={idx}>
                              <td>
                                <span className="table-team-name">
                                  {itm?.name}
                                </span>
                              </td>
                              <td>
                                {' '}
                                <span
                                  className={
                                    itm?.status === 'ACTIVE' ? 'sts' : 'sts1'
                                  }
                                >
                                  {itm?.status}
                                </span>
                              </td>
                              <td>
                                <div>
                                  <i
                                    className="fa fa-pencil font-20 text-muted "
                                    data-toggle="tooltip"
                                    data-placement="top"
                                    title="Edit"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => onGetId(itm)}
                                  ></i>
                                </div>
                              </td>
                            </tr>
                          ))}
                        {/* Add other rows as needed */}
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
  );
};

export default TitleList;
