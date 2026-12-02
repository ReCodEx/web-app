import React, { Component } from 'react';
import PropTypes from 'prop-types';
import ImmutablePropTypes from 'react-immutable-proptypes';
import { connect } from 'react-redux';
import { FormattedMessage, defineMessages } from 'react-intl';
import { Row, Col } from 'react-bootstrap';
import { formValueSelector } from 'redux-form';
import { lruMemoize } from 'reselect';

import Page from '../../components/layout/Page';
import { ExerciseNavigation } from '../../components/layout/Navigation';
import ResourceRenderer from '../../components/helpers/ResourceRenderer';
import Box from '../../components/widgets/Box';
import Callout from '../../components/widgets/Callout';
import { AssignmentsIcon, LockIcon, CheckRequiredIcon } from '../../components/icons';
import ExerciseCallouts, { exerciseCalloutsAreVisible } from '../../components/Exercises/ExerciseCallouts';
import ExerciseButtons from '../../components/Exercises/ExerciseButtons';
import AssignmentsTable from '../../components/Assignments/Assignment/AssignmentsTable';
import EditAssignmentForm, {
  prepareInitialValues as prepareEditFormInitialValues,
} from '../../components/forms/EditAssignmentForm';

import { fetchExerciseIfNeeded, sendNotification } from '../../redux/modules/exercises.js';
import { fetchRuntimeEnvironments } from '../../redux/modules/runtimeEnvironments.js';
import {
  create as assignExercise,
  editAssignment,
  deleteAssignment,
  syncWithExercise,
  SYNC_OPTIONS_ALL,
  fetchExerciseAssignments,
} from '../../redux/modules/assignments.js';
import { exerciseSelector } from '../../redux/selectors/exercises.js';

import { loggedInUserIdSelector } from '../../redux/selectors/auth.js';
import { groupDataAccessorSelector } from '../../redux/selectors/groups.js';
import { loggedUserCanAssignToGroupsSelector } from '../../redux/selectors/usersGroups.js';
import { assignmentEnvironmentsSelector, getExerciseAssignments } from '../../redux/selectors/assignments.js';

import { hasPermissions } from '../../helpers/common.js';
import withIntl, { withIntlProps } from '../../helpers/withIntl.js';

const messages = defineMessages({
  groupsBoxTitle: {
    id: 'app.exerciseAssignments.multiAssignBox',
    defaultMessage: 'Assign to Groups',
  },
});

const SUBMIT_BUTTON_MESSAGES = {
  submit: <FormattedMessage id="app.multiAssignForm.submit" defaultMessage="Assign Exercise" />,
  submitting: <FormattedMessage id="app.multiAssignForm.submitting" defaultMessage="Assigning Exercise..." />,
  success: <FormattedMessage id="app.multiAssignForm.success" defaultMessage="Exercise was assigned." />,
};

const getAssignmentsGroups = lruMemoize(assignments => assignments.map(({ groupId }) => groupId));

class ExerciseAssignments extends Component {
  state = { forkId: null };

  static loadAsync = ({ exerciseId }, dispatch) =>
    Promise.all([
      dispatch(fetchExerciseIfNeeded(exerciseId)),
      dispatch(fetchRuntimeEnvironments()),
      dispatch(fetchExerciseAssignments(exerciseId)),
    ]);

  componentDidMount() {
    this.props.loadAsync();
    this.reset();
  }

  componentDidUpdate(prevProps) {
    if (this.props.params.exerciseId !== prevProps.params.exerciseId) {
      this.props.loadAsync();
      this.reset();
    }
  }

  reset() {
    this.setState({ forkId: Math.random().toString() });
  }

  multiAssignFormInitialValues = lruMemoize(
    (visibleGroups, runtimeEnvironments, solutionFilesLimit, solutionSizeLimit, localizedTexts) => {
      const groups = visibleGroups.reduce((acc, { id }) => {
        acc[`id${id}`] = false;
        return acc;
      }, {});

      const enabledRuntime = runtimeEnvironments.reduce((acc, { id }) => {
        acc[id] = true;
        return acc;
      }, {});

      return prepareEditFormInitialValues({
        solutionFilesLimit,
        solutionSizeLimit,
        groups,
        runtimeEnvironmentIds: Object.keys(enabledRuntime),
        enabledRuntime,
        localizedTexts,
      });
    }
  );

  assignExercise = formData => {
    const { assignExercise, editAssignment } = this.props;

    return Promise.all(
      formData.groups.map(groupId => {
        return assignExercise(groupId).then(({ value: { id, version } }) =>
          editAssignment(id, Object.assign({}, { version }, formData))
        );
      })
    );
  };

  render() {
    const {
      userId,
      exercise,
      assignments,
      assignmentEnvironmentsSelector,
      assignableGroups,
      groupsAccessor,
      deadlines,
      visibility,
      canViewLimitRatios,
      syncAssignment,
      editAssignment,
      deleteAssignment,
      sendNotification,
      intl: { formatMessage },
    } = this.props;

    return (
      <Page
        icon={<AssignmentsIcon />}
        title={
          <FormattedMessage id="app.exerciseAssignments.title" defaultMessage="Group Assignments of the Exercise" />
        }
        resource={exercise}>
        {exercise => (
          <div>
            <ExerciseNavigation exercise={exercise} />

            {exerciseCalloutsAreVisible(exercise) && (
              <Row>
                <Col sm={12}>
                  <ExerciseCallouts {...exercise} />
                </Col>
              </Row>
            )}

            <ExerciseButtons {...exercise} sendNotification={sendNotification} />

            {hasPermissions(exercise, 'viewAssignments') && (
              <Row>
                <Col lg={12}>
                  <Box
                    title={
                      <FormattedMessage id="app.exerciseAssignments.titleShort" defaultMessage="Exercise Assignments" />
                    }
                    noPadding
                    unlimitedHeight>
                    <AssignmentsTable
                      assignments={assignments.toList()}
                      assignmentEnvironmentsSelector={assignmentEnvironmentsSelector}
                      userId={userId}
                      isAdmin={true}
                      showNames={false}
                      groupsAccessor={groupsAccessor}
                      showGroups={true}
                      syncAssignment={syncAssignment}
                      editAssignment={editAssignment}
                      deleteAssignment={deleteAssignment}
                    />
                  </Box>
                </Col>
              </Row>
            )}

            {!exercise.isBroken && hasPermissions(exercise, 'assign') && (
              <Row>
                <Col sm={12}>
                  {exercise.isLocked && (
                    <Callout variant="warning" icon={<LockIcon />}>
                      <FormattedMessage
                        id="app.ExercisePrefixIcons.isLocked"
                        defaultMessage="Exercise is locked by the author and cannot be assigned."
                      />
                    </Callout>
                  )}

                  {!exercise.hasReferenceSolutions && (
                    <Callout variant="warning" icon={<CheckRequiredIcon />}>
                      <FormattedMessage
                        id="app.exercise.noRefSolutions"
                        defaultMessage="Exercise has no proof of concept. Exercise must get at least one reference solution before it can be assigned."
                      />
                    </Callout>
                  )}

                  {!exercise.isLocked && exercise.hasReferenceSolutions && (
                    <Box title={formatMessage(messages.groupsBoxTitle)} unlimitedHeight>
                      <ResourceRenderer resourceArray={assignableGroups}>
                        {assignableGroups => (
                          <ResourceRenderer resourceArray={assignments}>
                            {assignments => (
                              <>
                                <Callout variant="info">
                                  <FormattedMessage
                                    id="app.exercise.assignToGroup"
                                    defaultMessage="Here, you can assign this exercise simultaneously to multiple groups under your supervision. The exercise can also be assigned from within the groups individually. Please note that an exercise may be assigned multiple times in a group, so beware of accidental repetitive assignment."
                                  />
                                </Callout>

                                <EditAssignmentForm
                                  form="multiAssign"
                                  userId={userId}
                                  initialValues={this.multiAssignFormInitialValues(
                                    assignableGroups,
                                    exercise.runtimeEnvironments,
                                    exercise.solutionFilesLimit,
                                    exercise.solutionSizeLimit,
                                    exercise.localizedTexts
                                  )}
                                  onSubmit={this.assignExercise}
                                  groups={assignableGroups}
                                  groupsAccessor={groupsAccessor}
                                  alreadyAssignedGroups={getAssignmentsGroups(assignments)}
                                  runtimeEnvironments={exercise.runtimeEnvironments}
                                  deadlines={deadlines}
                                  visibility={visibility}
                                  showSendNotification
                                  submitButtonMessages={SUBMIT_BUTTON_MESSAGES}
                                  mergeJudgeLogs={exercise.mergeJudgeLogs}
                                  canViewLimitRatios={canViewLimitRatios}
                                  localizedTextsLinks={exercise.localizedTextsLinks}
                                />
                              </>
                            )}
                          </ResourceRenderer>
                        )}
                      </ResourceRenderer>
                    </Box>
                  )}
                </Col>
              </Row>
            )}
          </div>
        )}
      </Page>
    );
  }
}

ExerciseAssignments.propTypes = {
  userId: PropTypes.string.isRequired,
  params: PropTypes.shape({
    exerciseId: PropTypes.string.isRequired,
  }).isRequired,
  exercise: ImmutablePropTypes.map,
  assignments: ImmutablePropTypes.map,
  assignmentEnvironmentsSelector: PropTypes.func,
  assignableGroups: ImmutablePropTypes.map,
  groupsAccessor: PropTypes.func.isRequired,
  deadlines: PropTypes.string,
  visibility: PropTypes.string,
  canViewLimitRatios: PropTypes.bool,
  loadAsync: PropTypes.func.isRequired,
  assignExercise: PropTypes.func.isRequired,
  syncAssignment: PropTypes.func.isRequired,
  editAssignment: PropTypes.func.isRequired,
  deleteAssignment: PropTypes.func.isRequired,
  sendNotification: PropTypes.func.isRequired,
  intl: withIntlProps.intl,
};

const multiAssignFormSelector = formValueSelector('multiAssign');

export default withIntl(
  connect(
    (state, { params: { exerciseId } }) => {
      const userId = loggedInUserIdSelector(state);
      return {
        userId,
        exercise: exerciseSelector(exerciseId)(state),
        assignments: getExerciseAssignments(state, exerciseId),
        assignmentEnvironmentsSelector: assignmentEnvironmentsSelector(state),
        assignableGroups: loggedUserCanAssignToGroupsSelector(state),
        groupsAccessor: groupDataAccessorSelector(state),
        deadlines: multiAssignFormSelector(state, 'deadlines'),
        visibility: multiAssignFormSelector(state, 'visibility'),
        canViewLimitRatios: multiAssignFormSelector(state, 'canViewLimitRatios'),
      };
    },
    (dispatch, { params: { exerciseId } }) => ({
      loadAsync: () => ExerciseAssignments.loadAsync({ exerciseId }, dispatch),
      assignExercise: groupId => dispatch(assignExercise(groupId, exerciseId)),
      syncAssignment: (id, syncOptions = SYNC_OPTIONS_ALL) => dispatch(syncWithExercise(id, syncOptions)),
      editAssignment: (id, body) => dispatch(editAssignment(id, body)),
      deleteAssignment: id => dispatch(deleteAssignment(id)),
      sendNotification: message => dispatch(sendNotification(exerciseId, message)),
    })
  )(ExerciseAssignments)
);
