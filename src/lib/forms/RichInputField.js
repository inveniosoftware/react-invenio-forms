/*
 * SPDX-FileCopyrightText: 2022 CERN.
 * SPDX-FileCopyrightText: 2020 Northwestern University.
 * SPDX-FileCopyrightText: 2024 KTH Royal Institute of Technology.
 * SPDX-License-Identifier: MIT
 */

import { FastField, Field, getIn } from "formik";
import PropTypes from "prop-types";
import { Component, isValidElement } from "react";
import { RichEditor } from "./RichEditor";
import { ErrorLabel } from "./ErrorLabel";
import { Form } from "semantic-ui-react";

export class RichInputField extends Component {
  renderFormField = (formikBag) => {
    const {
      fieldPath,
      label = "",
      required = false,
      className = "invenio-rich-input-field",
      editor = undefined,
      editorConfig = undefined,
      disabled = false,
      optimized = false,
      locale = undefined,
    } = this.props;
    const value = getIn(formikBag.form.values, fieldPath, "");
    const initialValue = getIn(formikBag.form.initialValues, fieldPath, "");
    const setEditorValue = (editor, shouldValidate = false) => {
      formikBag.form.setFieldValue(fieldPath, editor.getContent(), shouldValidate);
    };
    const error =
      getIn(formikBag.form.errors, fieldPath, false) ||
      // We check if initialValue changed to display the initialError,
      // otherwise it would be displayed despite updating the field
      (initialValue === value && getIn(formikBag.form.initialErrors, fieldPath, false));

    return (
      <Form.Field
        id={fieldPath}
        required={required}
        disabled={disabled}
        error={error}
        className={className}
      >
        {isValidElement(label) ? label : <label htmlFor={fieldPath}>{label}</label>}
        {editor ? (
          editor
        ) : (
          <RichEditor
            initialValue={initialValue}
            inputValue={() => value} // () =>  To avoid re-rendering
            optimized={optimized}
            editorConfig={editorConfig}
            locale={locale}
            onChange={(event, editor) => {
              setEditorValue(editor);
            }}
            onBlur={(event, editor) => {
              setEditorValue(editor, true);
              formikBag.form.setFieldTouched(fieldPath, true);
            }}
            disabled={disabled}
          />
        )}
        <ErrorLabel fieldPath={fieldPath} />
      </Form.Field>
    );
  };

  render() {
    const { optimized = false, fieldPath, helpText = undefined } = this.props;
    const FormikField = optimized ? FastField : Field;

    return (
      <>
        <FormikField id={fieldPath} name={fieldPath} component={this.renderFormField} />
        {helpText && <label className="helptext">{helpText}</label>}
      </>
    );
  }
}

RichInputField.propTypes = {
  className: PropTypes.string,
  editor: PropTypes.elementType,
  fieldPath: PropTypes.string.isRequired,
  optimized: PropTypes.bool,
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  required: PropTypes.bool,
  editorConfig: PropTypes.object,
  disabled: PropTypes.bool,
  helpText: PropTypes.string,
  locale: PropTypes.string,
};
