import { defineMessages } from '@edx/frontend-platform/i18n';

const messages = defineMessages({
  requirementsTitle: {
    id: 'course-authoring.schedule-section.requirements.title',
    defaultMessage: 'Requirements',
  },
  requirementsDescription: {
    id: 'course-authoring.schedule-section.requirements.description',
    defaultMessage: 'Expectations of the students taking this course',
  },
  timepickerLabel: {
    id: 'course-authoring.schedule-section.requirements.timepicker.label',
    defaultMessage: 'Hours of effort per week',
  },
  timepickerHelpText: {
    id: 'course-authoring.schedule-section.requirements.timepicker.help-text',
    defaultMessage: 'Time spent on all course work',
  },
  dropdownLabel: {
    id: 'course-authoring.schedule-section.requirements.dropdown.label',
    defaultMessage: 'Prerequisite courses',
  },
  dropdownHelpText: {
    id: 'course-authoring.schedule-section.requirements.dropdown.help-text',
    defaultMessage: 'Courses that students must complete before beginning this course',
  },
  dropdownEmptyText: {
    id: 'course-authoring.schedule-section.requirements.dropdown.empty-text',
    defaultMessage: 'None',
  },
  dropdownAddText: {
    id: 'course-authoring.schedule-section.requirements.dropdown.add-text',
    defaultMessage: 'Add a prerequisite course',
    description: 'Text of the dropdown that adds one more prerequisite course, shown when there is at least one',
  },
  removePrerequisite: {
    id: 'course-authoring.schedule-section.requirements.dropdown.remove',
    defaultMessage: 'Remove {courseName}',
    description: 'Label of the button that removes one prerequisite course; courseName is the course name',
  },
});

export default messages;
