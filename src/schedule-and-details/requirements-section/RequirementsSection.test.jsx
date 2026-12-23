import React from 'react';
import {
  render,
  fireEvent,
  act,
} from '@testing-library/react';
import { IntlProvider } from '@edx/frontend-platform/i18n';

import { courseDetailsMock, courseSettingsMock } from '../__mocks__';
import messages from './messages';
import entranceExamMessages from './entrance-exam/messages';
import RequirementsSection from '.';

const onChangeMock = jest.fn();
const courseIdMock = 'course-id-bar';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({
    courseId: courseIdMock,
  }),
}));

const RootWrapper = (props) => (
  <IntlProvider locale="en">
    <RequirementsSection {...props} />
  </IntlProvider>
);
const {
  effort,
  entranceExamEnabled,
  preRequisiteCourses,
  entranceExamMinimumScorePct,
} = courseDetailsMock;

const {
  aboutPageEditable,
  isEntranceExamsEnabled,
  possiblePreRequisiteCourses,
  isPrerequisiteCoursesEnabled,
} = courseSettingsMock;

const props = {
  effort,
  errorFields: {},
  aboutPageEditable,
  preRequisiteCourses,
  entranceExamEnabled,
  isEntranceExamsEnabled,
  possiblePreRequisiteCourses,
  entranceExamMinimumScorePct,
  isPrerequisiteCoursesEnabled,
  onChange: onChangeMock,
};

describe('<RequirementsSection />', () => {
  it('renders successfully', () => {
    const {
      getByText,
      getByLabelText,
      getByDisplayValue,
      getAllByRole,
    } = render(<RootWrapper {...props} />);
    const checkboxList = getAllByRole('checkbox');
    expect(getByText(messages.requirementsTitle.defaultMessage)).toBeInTheDocument();
    expect(getByText(messages.requirementsDescription.defaultMessage)).toBeInTheDocument();
    expect(getByLabelText(messages.timepickerLabel.defaultMessage)).toBeInTheDocument();
    expect(getByDisplayValue(props.effort)).toBeInTheDocument();
    expect(getByText(messages.timepickerHelpText.defaultMessage)).toBeInTheDocument();
    expect(getByLabelText(messages.dropdownLabel.defaultMessage)).toBeInTheDocument();
    expect(getByText(messages.dropdownHelpText.defaultMessage)).toBeInTheDocument();
    expect(getByText(entranceExamMessages.requirementsEntrance.defaultMessage)).toBeInTheDocument();
    expect(checkboxList.length).toBe(1);
    expect(checkboxList[0].checked).toBeTruthy();
  });

  it('should call onChange on input change', () => {
    const { getByDisplayValue } = render(<RootWrapper {...props} />);
    const input = getByDisplayValue(props.effort);
    act(() => {
      fireEvent.change(input, { target: { value: '12h' } });
    });
    expect(props.onChange).toHaveBeenCalledWith('12h', 'effort');
  });

  it('should hide content depend on flags', () => {
    const initialProps = {
      ...props,
      aboutPageEditable: false,
      isEntranceExamsEnabled: false,
      isPrerequisiteCoursesEnabled: false,
    };
    const { queryAllByLabelText } = render(<RootWrapper {...initialProps} />);
    expect(queryAllByLabelText(messages.timepickerLabel.defaultMessage).length).toBe(0);
    expect(queryAllByLabelText(messages.dropdownLabel.defaultMessage).length).toBe(0);
    expect(queryAllByLabelText(entranceExamMessages.requirementsEntrance.defaultMessage).length).toBe(0);
  });

  it('disables effort input and prerequisite dropdown when isEditable is false', () => {
    const { container, getByDisplayValue } = render(<RootWrapper {...props} isEditable={false} />);
    expect(getByDisplayValue(props.effort)).toBeDisabled();
    expect(container.querySelector('#prerequisiteDropdown')).toBeDisabled();
  });

  it('enables effort input when isEditable is true', () => {
    const { getByDisplayValue } = render(<RootWrapper {...props} isEditable />);
    expect(getByDisplayValue(props.effort)).not.toBeDisabled();
  });
});

describe('<RequirementsSection /> with several prerequisite courses', () => {
  const [quantum, demo] = possiblePreRequisiteCourses;
  const removeLabel = (course) =>
    messages.removePrerequisite.defaultMessage.replace('{courseName}', course.displayName);
  const openDropdown = (container) => {
    act(() => {
      fireEvent.click(container.querySelector('#prerequisiteDropdown'));
    });
  };

  beforeEach(() => {
    onChangeMock.mockClear();
  });

  it('shows every prerequisite the course already has', () => {
    const { getByText } = render(<RootWrapper {...props} preRequisiteCourses={[quantum.courseKey, demo.courseKey]} />);
    expect(getByText(quantum.displayName)).toBeInTheDocument();
    expect(getByText(demo.displayName)).toBeInTheDocument();
  });

  it('shows the key of a prerequisite that is not in the list of courses, so it is not lost', () => {
    const { getByText } = render(<RootWrapper {...props} preRequisiteCourses={['course-v1:Other+X1+2025']} />);
    expect(getByText('course-v1:Other+X1+2025')).toBeInTheDocument();
  });

  it('tells apart two runs of a course that have the same name', () => {
    const rerun = { ...quantum, courseKey: 'course-v1:edX+P315+2T2024', run: '2T2024' };
    const { container, getByRole } = render(
      <RootWrapper
        {...props}
        possiblePreRequisiteCourses={[...possiblePreRequisiteCourses, rerun]}
        preRequisiteCourses={[quantum.courseKey]}
      />,
    );
    const nameWithKey = (course) => `${course.displayName} (${course.courseKey})`;
    expect(getByRole('button', { name: removeLabel({ displayName: nameWithKey(quantum) }) })).toBeInTheDocument();
    openDropdown(container);
    expect(getByRole('button', { name: nameWithKey(rerun) })).toBeInTheDocument();
    expect(getByRole('button', { name: demo.displayName })).toBeInTheDocument();
  });

  it('adding a course keeps the ones already chosen', () => {
    const { container, getByRole } = render(<RootWrapper {...props} preRequisiteCourses={[quantum.courseKey]} />);
    openDropdown(container);
    act(() => {
      fireEvent.click(getByRole('button', { name: demo.displayName }));
    });
    expect(onChangeMock).toHaveBeenCalledWith([quantum.courseKey, demo.courseKey], 'preRequisiteCourses');
  });

  it('does not offer a course that is already chosen', () => {
    const { container, queryByRole } = render(<RootWrapper {...props} preRequisiteCourses={[quantum.courseKey]} />);
    openDropdown(container);
    expect(queryByRole('button', { name: quantum.displayName })).not.toBeInTheDocument();
  });

  it('removing a course keeps the rest', () => {
    const { getByRole } = render(<RootWrapper {...props} preRequisiteCourses={[quantum.courseKey, demo.courseKey]} />);
    act(() => {
      fireEvent.click(getByRole('button', { name: removeLabel(quantum) }));
    });
    expect(onChangeMock).toHaveBeenCalledWith([demo.courseKey], 'preRequisiteCourses');
  });

  it('None clears them all', () => {
    const { container, getByRole } = render(
      <RootWrapper {...props} preRequisiteCourses={[quantum.courseKey, demo.courseKey]} />,
    );
    openDropdown(container);
    act(() => {
      fireEvent.click(getByRole('button', { name: messages.dropdownEmptyText.defaultMessage }));
    });
    expect(onChangeMock).toHaveBeenCalledWith([], 'preRequisiteCourses');
  });

  it('cannot add or remove courses when the page is not editable', () => {
    const { container, getByRole } = render(
      <RootWrapper {...props} preRequisiteCourses={[quantum.courseKey]} isEditable={false} />,
    );
    expect(container.querySelector('#prerequisiteDropdown')).toBeDisabled();
    expect(getByRole('button', { name: removeLabel(quantum) })).toBeDisabled();
  });
});
