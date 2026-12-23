import {
  fireEvent,
  initializeMocks,
  render,
  screen,
  waitFor,
} from '@src/testUtils';
import { getCourseSettingsApiUrl } from '@src/data/api';
import { CourseAuthoringProvider } from '@src/CourseAuthoringContext';
import ScheduleAndDetails from '@src/schedule-and-details';
import { courseDetailsMock, courseSettingsMock } from '@src/schedule-and-details/__mocks__';
import { getCourseDetailsApiUrl } from '@src/schedule-and-details/data/api';
import pageMessages from '@src/schedule-and-details/messages';

import messages from './messages';

jest.mock('@src/authz/hooks', () => ({
  useCourseUserPermissions: jest.fn().mockReturnValue({
    isLoading: false,
    isAuthzEnabled: true,
    canViewScheduleAndDetails: true,
    canEditSchedule: true,
    canEditDetails: true,
  }),
}));

jest.mock('@src/editors/sharedComponents/TinyMceWidget', () => ({
  __esModule: true, // Required to mock a default export
  default: () => <div>Widget</div>,
  useEditorRef: jest.fn(() => ({ refReady: true, setEditorRef: jest.fn() })),
  prepareEditorRef: jest.fn(() => ({ refReady: true, setEditorRef: jest.fn() })),
}));

const courseId = '123';
const [quantum, demo] = courseSettingsMock.possiblePreRequisiteCourses;
const unlisted = 'course-v1:Other+X1+2025';
let axiosMock;

const openPage = async () => {
  render(
    <CourseAuthoringProvider courseId={courseId}>
      <ScheduleAndDetails />
    </CourseAuthoringProvider>,
  );
  await screen.findByText(messages.dropdownLabel.defaultMessage);
};
const removeButton = (name: string) =>
  screen.getByRole('button', { name: messages.removePrerequisite.defaultMessage.replace('{courseName}', name) });
const save = async () => fireEvent.click(await screen.findByText(pageMessages.buttonSaveText.defaultMessage));

describe('Saving prerequisite courses on the Schedule & Details page', () => {
  beforeEach(() => {
    axiosMock = initializeMocks().axiosMock;
    axiosMock.onGet(getCourseDetailsApiUrl(courseId)).reply(200, {
      ...courseDetailsMock,
      preRequisiteCourses: [quantum.courseKey, unlisted],
    });
    axiosMock.onGet(getCourseSettingsApiUrl(courseId)).reply(200, courseSettingsMock);
    axiosMock.onPut(getCourseDetailsApiUrl(courseId)).reply(200);
  });

  it('sends the whole list after one course is added and another removed', async () => {
    await openPage();
    fireEvent.click(screen.getByText(messages.dropdownAddText.defaultMessage));
    fireEvent.click(await screen.findByRole('button', { name: demo.displayName }));
    fireEvent.click(removeButton(quantum.displayName));
    await save();

    await waitFor(() => expect(axiosMock.history.put).toHaveLength(1));
    expect(JSON.parse(axiosMock.history.put[0].data).pre_requisite_courses).toEqual([unlisted, demo.courseKey]);
  });

  it('shows the error and keeps the list when the backend refuses a course key', async () => {
    axiosMock.onPut(getCourseDetailsApiUrl(courseId)).reply(400, 'Invalid prerequisite course key');
    await openPage();
    fireEvent.click(removeButton(quantum.displayName));
    await save();

    expect(await screen.findByText(pageMessages.alertFail.defaultMessage)).toBeInTheDocument();
    expect(removeButton(unlisted)).toBeInTheDocument();
  });
});
