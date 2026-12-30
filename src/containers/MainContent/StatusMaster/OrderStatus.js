import React, { useEffect } from 'react';
import AUX from '../../../hoc/Aux_';
import { MDBDataTable } from 'mdbreact';
import { Link } from 'react-router-dom';
import { getOrderStatus } from '../../../redux/MainAction';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';

const OrderStatus = () => {
  const dispatch = useDispatch();
  const statusList = useSelector((state) => state.Zeed.orderStatus);

  useEffect(() => {
    getRolList();
  }, []);

  const getRolList = () => {
    var DATA = {
      startRange: '0',
      count: '1000',
    };
    dispatch(getOrderStatus(DATA));
  };
  console.log('statusList', statusList);
  const data = {
    columns: [
      {
        label: 'Display Status',
        field: 'displayStatus',
      },
      {
        label: 'Date',
        field: 'createdAt',
      },
      {
        label: 'Status',
        field: 'status',
      },
      {
        label: 'Action',
        field: 'id',
      },
    ],
    rows: statusList?.map((Item) => {
      return {
        displayStatus: Item.displayStatus,
        createdAt: moment(Item.createdAt * 1000).format('L'),
        status: Item.status,
        id: <Link to={'/'} className="mdi mdi-grease-pencil"></Link>,
      };
    }),
  };
  return (
    <AUX>
      <div className="page-content-wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="card m-b-20">
                <div className="card-body">
                  {/* <div className='d-flex justify-content-end'>
                               <Link to='/roles/add'>
                                <Button size="sm" color="secondary" onClick >Add Roles</Button>
                               </Link>
                               </div> */}
                  <MDBDataTable bordered hover data={data} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AUX>
  );
};

export default OrderStatus;
