import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { reduxForm } from 'redux-form';
import { Container, Row, Col } from 'react-bootstrap';

import Callout from '../../widgets/Callout';
import FormBox from '../../widgets/FormBox';
import SubmitButton from '../SubmitButton';
import { NumericTextField } from '../Fields';

const PointsForm = ({
  submitting,
  handleSubmit,
  dirty,
  submitFailed = false,
  submitSucceeded = false,
  invalid,
  warning,
  scoredPoints = null,
  maxPoints,
  maxPointsEver,
}) => (
  <FormBox
    title={<FormattedMessage id="app.pointsForm.title" defaultMessage="Awarded Points" />}
    type={submitSucceeded ? 'success' : undefined}
    isOpen={true}
    collapsable={true}
    footer={
      <div className="text-center">
        <SubmitButton
          id="bonus-points"
          handleSubmit={handleSubmit}
          submitting={submitting}
          dirty={dirty}
          hasSucceeded={submitSucceeded}
          hasFailed={submitFailed}
          invalid={invalid}
          messages={{
            submit: <FormattedMessage id="generic.save" defaultMessage="Save" />,
            submitting: <FormattedMessage id="generic.saving" defaultMessage="Saving..." />,
            success: <FormattedMessage id="generic.saved" defaultMessage="Saved" />,
          }}
        />
      </div>
    }>
    {submitFailed && (
      <Callout variant="danger">
        <FormattedMessage id="app.pointsForm.failed" defaultMessage="Cannot save the bonus points." />
      </Callout>
    )}

    <Container fluid>
      <Row>
        <Col sm={12}>
          <p>
            <strong className="me-2">
              <FormattedMessage id="app.pointsForm.scoredPoints" defaultMessage="Scored points from the last evaluation" />:
            </strong>
            {scoredPoints !== null ? scoredPoints : '-'} / {maxPoints}
            {maxPointsEver !== maxPoints && (
              <small className="ms-3 text-body-secondary">
                <FormattedMessage
                  id="app.pointsForm.maxPointsEver"
                  defaultMessage="(max. points limit regardless of deadlines is {maxPointsEver})"
                  values={{ maxPointsEver }}
                />
              </small>
            )}
          </p>
        </Col>
      </Row>
      <Row>
        <Col sm={6}>
          <NumericTextField
            name="overriddenPoints"
            validateMin={-10000}
            validateMax={10000}
            maxLength={6}
            nullable
            label={<FormattedMessage id="app.pointsForm.pointsOverride" defaultMessage="Points override:" />}
          />
        </Col>
        <Col sm={6}>
          <NumericTextField
            name="bonusPoints"
            validateMin={-10000}
            validateMax={10000}
            maxLength={6}
            label={<FormattedMessage id="app.pointsForm.bonusPoints" defaultMessage="Bonus points:" />}
          />
        </Col>
      </Row>
    </Container>

    {warning && <Callout variant="warning">{warning}</Callout>}
  </FormBox>
);

PointsForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  submitFailed: PropTypes.bool,
  dirty: PropTypes.bool,
  submitSucceeded: PropTypes.bool,
  submitting: PropTypes.bool,
  invalid: PropTypes.bool,
  warning: PropTypes.any,
  scoredPoints: PropTypes.number,
  maxPoints: PropTypes.number.isRequired,
  maxPointsEver: PropTypes.number.isRequired,
};

const warn = ({ overriddenPoints }, { maxPointsEver }) => {
  const warnings = {};
  if (typeof overriddenPoints === 'number') {
    if (overriddenPoints < 0 || overriddenPoints > maxPointsEver) {
      warnings.overriddenPoints = (
        <FormattedMessage
          id="app.pointsForm.validation.overrideOutOfRange"
          defaultMessage="Points override is out of the regular range. The regular score for this assignment is between 0 and {maxPointsEver}."
          values={{ maxPointsEver }}
        />
      );
    }
  }
  return warnings;
};

export default reduxForm({
  form: 'bonus-points',
  enableReinitialize: true,
  keepDirtyOnReinitialize: false,
  warn,
})(PointsForm);
