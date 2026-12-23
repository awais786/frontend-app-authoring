import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from '@edx/frontend-platform/i18n';
import { Form, Dropdown, IconButton } from '@openedx/paragon';
import { Close } from '@openedx/paragon/icons';

import { TIME_FORMAT } from '../../constants';
import SectionSubHeader from '../../generic/section-sub-header';
import EntranceExam from './entrance-exam';
import messages from './messages';

const RequirementsSection = ({
  effort,
  errorFields,
  aboutPageEditable,
  preRequisiteCourses,
  entranceExamEnabled,
  isEntranceExamsEnabled,
  possiblePreRequisiteCourses,
  entranceExamMinimumScorePct,
  isPrerequisiteCoursesEnabled,
  isEditable = true,
  onChange,
}) => {
  const intl = useIntl();
  // The backend stores a list of prerequisite courses: keep every one of them, not only the first.
  const selectedKeys = preRequisiteCourses || [];
  // Built once per list: a site can offer thousands of courses, and this renders on every keystroke in the page.
  const courseNames = useMemo(() => {
    const courses = possiblePreRequisiteCourses || [];
    const runsPerName = new Map();
    courses.forEach(({ displayName }) => runsPerName.set(displayName, (runsPerName.get(displayName) || 0) + 1));
    // Runs of one course often share a name: the key tells them apart.
    return new Map(courses.map(({ courseKey, displayName }) => [
      courseKey,
      runsPerName.get(displayName) > 1 ? `${displayName} (${courseKey})` : displayName,
    ]));
  }, [possiblePreRequisiteCourses]);
  const courseName = (courseKey) => courseNames.get(courseKey) || courseKey;
  const availableCourses = (possiblePreRequisiteCourses || []).filter(
    (course) => !selectedKeys.includes(course.courseKey),
  );
  const toggleText = selectedKeys.length
    ? intl.formatMessage(messages.dropdownAddText)
    : intl.formatMessage(messages.dropdownEmptyText);

  const renderPrerequisiteDropdown = () => (
    <Form.Group
      className="form-group-custom dropdown-prerequisite"
      controlId="prerequisiteDropdown"
    >
      <Form.Label>{intl.formatMessage(messages.dropdownLabel)}</Form.Label>
      {selectedKeys.length > 0 && (
        <ul className="list-unstyled mb-2 prerequisite-list">
          {selectedKeys.map((courseKey) => (
            <li key={courseKey} className="d-flex align-items-center">
              <span>{courseName(courseKey)}</span>
              <IconButton
                src={Close}
                iconAs={Close}
                size="sm"
                alt={intl.formatMessage(messages.removePrerequisite, { courseName: courseName(courseKey) })}
                disabled={!isEditable}
                onClick={() => onChange(selectedKeys.filter((key) => key !== courseKey), 'preRequisiteCourses')}
              />
            </li>
          ))}
        </ul>
      )}
      <Dropdown className="bg-white">
        <Dropdown.Toggle id="prerequisiteDropdown" variant="outline-primary" disabled={!isEditable}>
          {toggleText}
        </Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Item
            key={intl.formatMessage(messages.dropdownEmptyText)}
            onClick={isEditable ? () => onChange([], 'preRequisiteCourses') : undefined}
          >
            {intl.formatMessage(messages.dropdownEmptyText)}
          </Dropdown.Item>
          {availableCourses.map((course) => (
            <Dropdown.Item
              key={course.courseKey}
              onClick={isEditable
                ? () => onChange([...selectedKeys, course.courseKey], 'preRequisiteCourses')
                : undefined}
            >
              {courseName(course.courseKey)}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown>
      <Form.Control.Feedback>
        {intl.formatMessage(messages.dropdownHelpText)}
      </Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <section className="section-container requirements-section">
      <SectionSubHeader
        title={intl.formatMessage(messages.requirementsTitle)}
        description={intl.formatMessage(messages.requirementsDescription)}
      />
      {aboutPageEditable && (
        <Form.Group className="form-group-custom">
          <Form.Label>
            {intl.formatMessage(messages.timepickerLabel)}
          </Form.Label>
          <Form.Control
            value={effort || ''}
            placeholder={TIME_FORMAT.toUpperCase()}
            onChange={(e) => onChange(e.target.value, 'effort')}
            disabled={!isEditable}
          />
          <Form.Control.Feedback>
            {intl.formatMessage(messages.timepickerHelpText)}
          </Form.Control.Feedback>
        </Form.Group>
      )}
      {isPrerequisiteCoursesEnabled && renderPrerequisiteDropdown()}
      {isEntranceExamsEnabled && (
        <EntranceExam
          errorEffort={errorFields?.entranceExamMinimumScorePct}
          isCheckedString={entranceExamEnabled}
          entranceExamMinimumScorePct={entranceExamMinimumScorePct}
          isEditable={isEditable}
          onChange={onChange}
        />
      )}
    </section>
  );
};

const preRequisitesCourse = {
  courseKey: PropTypes.string,
  displayName: PropTypes.string,
  lmsLink: PropTypes.string,
  number: PropTypes.string,
  org: PropTypes.string,
  rerunLink: PropTypes.string,
  run: PropTypes.string,
  url: PropTypes.string,
};

RequirementsSection.defaultProps = {
  effort: '',
  errorFields: {},
  entranceExamEnabled: '',
  preRequisiteCourses: [],
  entranceExamMinimumScorePct: '',
};

RequirementsSection.propTypes = {
  effort: PropTypes.string,
  errorFields: PropTypes.objectOf(PropTypes.string),
  aboutPageEditable: PropTypes.bool.isRequired,
  preRequisiteCourses: PropTypes.arrayOf(PropTypes.string),
  entranceExamEnabled: PropTypes.string,
  isEntranceExamsEnabled: PropTypes.bool.isRequired,
  possiblePreRequisiteCourses: PropTypes.arrayOf(
    PropTypes.shape(preRequisitesCourse),
  ).isRequired,
  entranceExamMinimumScorePct: PropTypes.string,
  isPrerequisiteCoursesEnabled: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default RequirementsSection;
