import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { Table, Popover, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Link } from 'react-router-dom';

import Box from '../../widgets/Box';
import DateTime from '../../widgets/DateTime';
import Confirm from '../../forms/Confirm';
import Icon, { AbortIcon, AssignmentIcon } from '../../icons';
import withLinks from '../../../helpers/withLinks.js';

const formatArgs = args =>
  args && typeof args === 'object'
    ? Object.keys(args)
        .map(key => `${key}=${typeof args[key] === 'object' ? JSON.stringify(args[key]) : args[key]}`)
        .join(', ')
    : args;

const AsyncJobsList = ({ asyncJobs, abort = null, links: { ASSIGNMENT_DETAIL_URI_FACTORY } }) => (
  <Box title={<FormattedMessage id="app.asyncJobs.list.title" defaultMessage="Recent Jobs" />} noPadding>
    {asyncJobs && asyncJobs.length > 0 ? (
      <Table size="sm" hover className="card-table">
        <thead>
          <tr>
            <th />
            <th>
              <FormattedMessage id="generic.createdAt" defaultMessage="Created at" />
            </th>
            <th>
              <FormattedMessage id="generic.scheduledAt" defaultMessage="Scheduled at" />
            </th>
            <th>
              <FormattedMessage id="generic.startedAt" defaultMessage="Started at" />
            </th>
            <th>
              <FormattedMessage id="generic.finishedAt" defaultMessage="Finished at" />
            </th>
            <th>
              <FormattedMessage id="app.asyncJobs.list.command" defaultMessage="Command" />
            </th>
            <th>
              <FormattedMessage id="generic.errorMessage" defaultMessage="Error message" />
            </th>
            <th />
            <th />
          </tr>
        </thead>
        <tbody>
          {asyncJobs
            .sort((a, b) => b.createdAt - a.createdAt)
            .map(job => (
              <tr key={job.id} className={job.finishedAt ? 'text-body-secondary' : ''}>
                <td className="small align-baseline text-body-secondary text-center px-2">
                  {job.finishedAt ? (
                    <Icon icon="box" />
                  ) : job.startedAt ? (
                    <Icon icon="running" className="text-danger" />
                  ) : job.scheduledAt ? (
                    <Icon icon={['far', 'clock']} className="text-warning" />
                  ) : (
                    <Icon icon="child" className="text-success" />
                  )}
                </td>
                <td className="small text-nowrap align-baseline">
                  <DateTime unixTs={job.createdAt} showDate={false} showSeconds showOverlay />
                </td>
                <td className="small text-nowrap align-baseline">
                  <DateTime unixTs={job.scheduledAt} emptyPlaceholder="-" />
                </td>
                <td className="small text-nowrap align-baseline">
                  {job.startedAt ? (
                    <OverlayTrigger
                      placement="bottom"
                      overlay={
                        <Popover id={`start-${job.id}`}>
                          <Popover.Header>
                            <FormattedMessage id="app.asyncJobs.list.processInfo" defaultMessage="Processing info" />
                          </Popover.Header>
                          <Popover.Body>
                            <DateTime unixTs={job.startedAt} showSeconds showRelative />
                            <br />
                            <FormattedMessage id="app.asyncJobs.list.worker" defaultMessage="Worker" />:{' '}
                            <code>{job.workerId}</code>
                            <br />
                            <FormattedMessage id="app.asyncJobs.list.retries" defaultMessage="Retries" />: {job.retries}
                          </Popover.Body>
                        </Popover>
                      }>
                      {
                        <span>
                          <DateTime unixTs={job.startedAt} showDate={false} showSeconds />
                        </span>
                      }
                    </OverlayTrigger>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="small text-nowrap align-baseline">
                  <DateTime unixTs={job.finishedAt} emptyPlaceholder="-" showDate={false} showSeconds showOverlay />
                </td>
                <td className="align-baseline">
                  {job.arguments && Object.keys(job.arguments).length > 0 ? (
                    <OverlayTrigger
                      overlay={
                        <Popover id={`pop-${job.id}`}>
                          <Popover.Header>
                            <FormattedMessage id="app.asyncJobs.list.args" defaultMessage="Command arguments" />
                          </Popover.Header>
                          <Popover.Body>
                            <code>{formatArgs(job.arguments)}</code>
                          </Popover.Body>
                        </Popover>
                      }>
                      <code>{job.command}</code>
                    </OverlayTrigger>
                  ) : (
                    <code>{job.command}</code>
                  )}
                </td>
                <td className="small text-nowrap align-baseline">{job.error}</td>
                <td>
                  {job.associatedAssignment && (
                    <OverlayTrigger
                      overlay={
                        <Tooltip id={`assignment-${job.id}`}>
                          <FormattedMessage
                            id="app.asyncJobs.list.associatedAssignment"
                            defaultMessage="Associated assignment"
                          />
                        </Tooltip>
                      }>
                      <Link to={ASSIGNMENT_DETAIL_URI_FACTORY(job.associatedAssignment)}>
                        <AssignmentIcon />
                      </Link>
                    </OverlayTrigger>
                  )}
                </td>
                <td>
                  {abort && !job.startedAt && !job.finishedAt && (
                    <Confirm
                      id={`confirm-${job.id}`}
                      onConfirmed={() => abort(job.id)}
                      question={
                        <FormattedMessage
                          id="app.asyncJobs.list.abortConfirm"
                          defaultMessage="Do you really wish to abort the selected background job?"
                        />
                      }>
                      <AbortIcon className="text-danger" gapRight={2} />
                    </Confirm>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </Table>
    ) : (
      <div className="small text-center text-body-secondary p-3">
        <FormattedMessage
          id="app.asyncJobs.list.noJobs"
          defaultMessage="No background jobs have been enqueued recently..."
        />
      </div>
    )}
  </Box>
);

AsyncJobsList.propTypes = {
  asyncJobs: PropTypes.array.isRequired,
  abort: PropTypes.func,
  links: PropTypes.object,
};

export default withLinks(AsyncJobsList);
