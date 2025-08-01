// rule validate (những yêu cầu để công nhận là validate)
// email: isRequired, isEmail
// name: isRequired, isName(có thể tiếng việt, tiếng anh, max 50)
// gender: isRequired
// country: isRequired
// password: isRequired, min 8 , max 30
// confirmedPassword: isRequired, min 8 , max 30, isSame(password)
// agree: isRequired
const REG_EMAIL =
    /^[a-zA-Z\d\.\-\_]+(\+\d+)?@[a-zA-Z\d\.\-\_]{1,65}\.[a-zA-Z]{1,5}$/;
const REG_NAME =
    /^[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF]+((\s[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF]+)+)?$/;

// Viết hàm nhận vào value kiểm tra value theo điều kiện nếu đúng thì return ""
//  nếu sai điều kiện thì return "câu chửi"

const isRequired = (value) => (value ? "" : "That fied is required"); // hàm chặn để trống
const isEmail = (value) => (REG_EMAIL.test(value) ? "" : "Email is invalid");
const isName = (value) => (REG_NAME.test(value) ? "" : "Name is invalid");
const min = (numBound) => (value) => (value.length >= numBound ? "" : `Min is ${numBound}`);
const max = (numBound) => (value) => (value.length <= numBound ? "" : `Max is ${numBound}`);
const isSame = (paramsValue, fieldName1, fieldName2) => (value) => (value == paramsValue ? "" : `${fieldName1} is not same ${fieldName2}`);

// Ta có 1 object có cấu trúc như sau
/*
    {
        value: giá trị trong input(controlNode) cần kiểm tra
        funcs: mảng các hàm dùng để kiểm tra value : hàm phải có dạng (value) => câu chữi
        parentNode: cha của input, dùng để nhét thêm câu chửi
        controlNodes: mảng các input để mình tô đỏ (thêm class is-invalid)
    }
VD:
    let nameNode = document.querySelector("#name");
    let paramsObject = {
        value: nameNode.value,
        funcs: [isRequired, isName],
        parentNode: nameNode.parentElement,
        controlNode: [nameNode],
    };
*/

// code hàm hiển thị thông báo lỗi
const createMsg = (parentNode, controlNodes, msg) => {
    // tạo div chứa câu chửi
    let invalidDiv = document.createElement("div");
    invalidDiv.innerHTML = msg;
    invalidDiv.className = "invalid-feedback";
    parentNode.appendChild(invalidDiv);
    controlNodes.forEach((inputNode) => {
        inputNode.classList.add("is-invalid");
    });
};

// test thử hàm hiển thị
// let nameNode = document.querySelector("#name");
// createMsg(nameNode.parentNode, [nameNode], "Đồ chó");

// Hàm isValid: là hàm nhận vào 1 object có dạng
// {value, funcs, parentNode, controlNodes}
// duyệt mảng các hàm funcs, đi qua từng func
//          và chạy func đó với value
//          nếu func trả về chuỗi != "" thì gọi createMsg để hiển thị
//              đồng thời ngừng luôn return Msg
// duyệt hết luôn kh bị chửi gì thì return ""

const isValid = ({ value, funcs, parentNode, controlNodes }) => {
    // duyệt danh sách hàm cần kiểm tra
    for (const funcCheck of funcs) {
        let msg = funcCheck(value);
        if (msg) {
            createMsg(parentNode, controlNodes, msg);
            return msg; // ngừng luôn và ném câu chữi ra
        }
    };
    return ""; // nếu kh bị chữi gì thì return ""
}
// test
// let nameNode = document.querySelector("#name");
// isValid({
//     value: nameNode.value,
//     funcs: [isRequired, isName],
//     parentNode: nameNode.parentElement,
//     controlNodes: [nameNode],
// });

// hàm xóa thông báo lỗi
const clearMsg = () => {
    document.querySelectorAll(".is-invalid").forEach((inputNode) => {
        inputNode.classList.remove("is-invalid");
    });
    document.querySelectorAll(".invalid-feedback").forEach((item) => {
        item.remove();
    });
};

// main flow
document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();// chặn reset trang
    clearMsg();
    // dom đến các nút input
    const emailNode = document.querySelector("#email");
    const nameNode = document.querySelector("#name");
    const genderNode = document.querySelector("#gender");
    const passwordNode = document.querySelector("#password");
    const confirmedPasswordNode = document.querySelector("#confirmedPassword");
    const countryNode = document.querySelector("input[name='country']:checked");
    const agreeNode = document.querySelector("input#agree:checked");
    //
    let errMsg = [
        // email:
        isValid({
            value: emailNode.value,
            funcs: [isRequired, isEmail],
            parentNode: emailNode.parentElement,
            controlNodes: [emailNode],
        }),
        // name:
        isValid({
            value: nameNode.value,
            funcs: [isRequired, isName],
            parentNode: nameNode.parentElement,
            controlNodes: [nameNode],
        }),
        // gender:
        isValid({
            value: genderNode.value,
            funcs: [isRequired],
            parentNode: genderNode.parentElement,
            controlNodes: [genderNode],
        }),
        // password:
        isValid({
            value: passwordNode.value,
            funcs: [isRequired, min(8), max(30)],
            parentNode: passwordNode.parentElement,
            controlNodes: [passwordNode],
        }),
        // confirmedPassword:
        isValid({
            value: confirmedPasswordNode.value,
            funcs: [isRequired, min(8), max(30), isSame(passwordNode.value, "confirmed password", "password")],
            parentNode: confirmedPasswordNode.parentElement,
            controlNodes: [confirmedPasswordNode],
        }),
        // country:
        isValid({
            value: countryNode ? countryNode.value : "",
            funcs: [isRequired],
            parentNode: document.querySelector(".form-check-country").parentElement,
            controlNodes: document.querySelectorAll("input[name='country']"),
        }),
        // agree:
        isValid({
            value: agreeNode ? agreeNode.value : "",
            funcs: [isRequired],
            parentNode: document.querySelector("#agree").parentElement,
            controlNodes: [document.querySelector("#agree")],
        })
    ];
    console.log(errMsg);

    let isValidForm = errMsg.every((item) => item == "");
    if (isValidForm) {
        alert("Form is valid")
    }
});